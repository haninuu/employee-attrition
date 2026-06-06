import { NextResponse } from 'next/server';
import { predictAttrition, EmployeeInput } from '@/lib/ml';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let csvText = '';
    const userId = req.headers.get('x-user-id') || undefined;

    // 1. Get CSV text from either Multipart Form or raw body
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File;
      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }
      csvText = await file.text();
    } else {
      csvText = await req.text();
    }

    if (!csvText || csvText.trim() === '') {
      return NextResponse.json({ error: 'Empty file payload' }, { status: 400 });
    }

    // 2. Parse CSV
    const lines = csvText.split(/\r?\n/);
    if (lines.length <= 1) {
      return NextResponse.json({ error: 'CSV must contain a header row and at least one data row' }, { status: 400 });
    }

    // Headers processing
    const rawHeaders = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
    
    // Validate headers
    // Required mappings (case insensitive)
    const requiredFields = [
      'employeeid',
      'name',
      'age',
      'department',
      'jobrole',
      'monthlyincome',
      'jobsatisfaction',
      'overtime',
      'distancefromhome',
      'yearsatcompany',
      'worklifebalance',
    ];

    const headerIndexes: Record<string, number> = {};
    rawHeaders.forEach((header, idx) => {
      const normalized = header.toLowerCase().replace(/[\s_]/g, '');
      headerIndexes[normalized] = idx;
    });

    const missingFields = requiredFields.filter((field) => headerIndexes[field] === undefined);
    if (missingFields.length > 0) {
      return NextResponse.json({
        error: `Missing required columns in CSV: ${missingFields.join(', ')}. Please use correct CSV format.`,
        detectedHeaders: rawHeaders,
      }, { status: 400 });
    }

    const results: any[] = [];
    const errors: { row: number; error: string }[] = [];

    // 3. Loop through lines and parse rows
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line === '') continue; // Skip empty rows

      // Handle basic comma parsing (handling quotes)
      const values: string[] = [];
      let currentVal = '';
      let insideQuote = false;
      for (let charIdx = 0; charIdx < line.length; charIdx++) {
        const char = line[charIdx];
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          values.push(currentVal.trim().replace(/^"|"$/g, ''));
          currentVal = '';
        } else {
          currentVal += char;
        }
      }
      values.push(currentVal.trim().replace(/^"|"$/g, ''));

      // Validate column lengths
      if (values.length < rawHeaders.length) {
        errors.push({ row: i + 1, error: 'Incomplete columns on this row' });
        continue;
      }

      try {
        const getVal = (field: string) => values[headerIndexes[field]];

        const empId = getVal('employeeid');
        const name = getVal('name');
        const age = parseInt(getVal('age'), 10);
        const department = getVal('department') as any;
        const jobRole = getVal('jobrole');
        const monthlyIncome = parseFloat(getVal('monthlyincome'));
        const jobSatisfaction = parseInt(getVal('jobsatisfaction'), 10);
        const overtime = getVal('overtime') as any;
        const distanceFromHome = parseFloat(getVal('distancefromhome'));
        const yearsAtCompany = parseInt(getVal('yearsatcompany'), 10);
        const workLifeBalance = parseInt(getVal('worklifebalance'), 10);

        // Validation types
        if (!empId || !name || isNaN(age) || isNaN(monthlyIncome) || isNaN(jobSatisfaction) || isNaN(distanceFromHome) || isNaN(yearsAtCompany) || isNaN(workLifeBalance)) {
          errors.push({ row: i + 1, error: 'Data parsing failed. Check numeric columns.' });
          continue;
        }

        if (jobSatisfaction < 1 || jobSatisfaction > 4 || workLifeBalance < 1 || workLifeBalance > 4) {
          errors.push({ row: i + 1, error: 'Job satisfaction and work-life balance must be between 1 and 4.' });
          continue;
        }

        if (overtime !== 'Yes' && overtime !== 'No') {
          errors.push({ row: i + 1, error: 'Overtime must be "Yes" or "No".' });
          continue;
        }

        // Run prediction
        const mlInput: EmployeeInput = {
          age,
          department,
          jobRole,
          monthlyIncome,
          jobSatisfaction,
          overtime,
          distanceFromHome,
          yearsAtCompany,
          workLifeBalance,
        };

        const pred = predictAttrition(mlInput);

        results.push({
          employeeId: empId,
          name,
          age,
          department,
          jobRole,
          riskScore: pred.riskScore,
          riskLevel: pred.riskLevel,
          prediction: pred.prediction,
          probability: pred.probability,
          topRiskFactors: pred.topRiskFactors,
          topRetentionFactors: pred.topRetentionFactors,
          recommendations: pred.recommendations,
        });
      } catch (err: any) {
        errors.push({ row: i + 1, error: err.message || 'Unknown processing error' });
      }
    }

    // 4. Log Action
    await prisma.auditLog.create({
      data: {
        userId: userId,
        action: 'BULK_PREDICTION',
        resourceType: 'prediction',
        details: `Processed bulk prediction: Total=${results.length + errors.length}, Success=${results.length}, Errors=${errors.length}`,
      },
    });

    return NextResponse.json({
      summary: {
        totalRows: lines.length - 1,
        processedCount: results.length,
        failedCount: errors.length,
      },
      results,
      errors,
    });
  } catch (error) {
    console.error('Error handling bulk prediction:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
