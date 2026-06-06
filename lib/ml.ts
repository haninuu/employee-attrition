export interface EmployeeInput {
  age: number;
  department: 'Sales' | 'Research & Development' | 'Human Resources';
  jobRole: string;
  monthlyIncome: number;
  jobSatisfaction: number; // 1-4
  overtime: 'Yes' | 'No';
  distanceFromHome: number;
  yearsAtCompany: number;
  workLifeBalance: number; // 1-4
}

export interface ShapValue {
  feature: string;
  label: string;
  value: number; // impact on probability in percentage points (-100 to 100)
}

export interface PredictionResult {
  prediction: 'Leave' | 'Stay';
  probability: number; // 0 to 1
  riskLevel: 'Low' | 'Medium' | 'High';
  riskScore: number; // 0 to 100
  shapValues: ShapValue[];
  topRiskFactors: string[];
  topRetentionFactors: string[];
  recommendations: string[];
}

export function predictAttrition(input: EmployeeInput): PredictionResult {
  const {
    age,
    department,
    jobRole,
    monthlyIncome,
    jobSatisfaction,
    overtime,
    distanceFromHome,
    yearsAtCompany,
    workLifeBalance,
  } = input;

  // Baseline log odds (roughly represents ~16% base rate attrition)
  const intercept = -1.65;
  
  // Feature weights (Beta coefficients in logistic regression)
  const weights: Record<string, { weight: number; label: string }> = {};

  // 1. Overtime
  if (overtime === 'Yes') {
    weights['overtime'] = { weight: 0.95, label: 'Frequent Overtime' };
  } else {
    weights['overtime'] = { weight: -0.4, label: 'No Overtime' };
  }

  // 2. Job Satisfaction
  if (jobSatisfaction === 1) {
    weights['jobSatisfaction'] = { weight: 1.1, label: 'Very Low Job Satisfaction' };
  } else if (jobSatisfaction === 2) {
    weights['jobSatisfaction'] = { weight: 0.5, label: 'Low Job Satisfaction' };
  } else if (jobSatisfaction === 4) {
    weights['jobSatisfaction'] = { weight: -0.6, label: 'High Job Satisfaction' };
  } else {
    weights['jobSatisfaction'] = { weight: -0.1, label: 'Medium Job Satisfaction' };
  }

  // 3. Work Life Balance
  if (workLifeBalance === 1) {
    weights['workLifeBalance'] = { weight: 0.8, label: 'Poor Work-Life Balance' };
  } else if (workLifeBalance === 2) {
    weights['workLifeBalance'] = { weight: 0.35, label: 'Fair Work-Life Balance' };
  } else if (workLifeBalance === 4) {
    weights['workLifeBalance'] = { weight: -0.5, label: 'Excellent Work-Life Balance' };
  } else {
    weights['workLifeBalance'] = { weight: -0.15, label: 'Good Work-Life Balance' };
  }

  // 4. Monthly Income
  if (monthlyIncome < 3000) {
    weights['monthlyIncome'] = { weight: 0.9, label: 'Low Monthly Salary (<$3k)' };
  } else if (monthlyIncome < 5000) {
    weights['monthlyIncome'] = { weight: 0.4, label: 'Below-Average Salary (<$5k)' };
  } else if (monthlyIncome > 12000) {
    weights['monthlyIncome'] = { weight: -0.9, label: 'High Monthly Salary (>$12k)' };
  } else if (monthlyIncome > 8000) {
    weights['monthlyIncome'] = { weight: -0.5, label: 'Above-Average Salary (>$8k)' };
  } else {
    weights['monthlyIncome'] = { weight: -0.05, label: 'Average Salary' };
  }

  // 5. Distance From Home
  if (distanceFromHome > 15) {
    weights['distanceFromHome'] = { weight: 0.6, label: 'Long Commuting Distance (>15 miles)' };
  } else if (distanceFromHome > 8) {
    weights['distanceFromHome'] = { weight: 0.25, label: 'Moderate Commuting Distance' };
  } else {
    weights['distanceFromHome'] = { weight: -0.3, label: 'Short Commuting Distance (<8 miles)' };
  }

  // 6. Years At Company
  if (yearsAtCompany < 2) {
    weights['yearsAtCompany'] = { weight: 0.65, label: 'New Employee tenure (<2 years)' };
  } else if (yearsAtCompany > 8) {
    weights['yearsAtCompany'] = { weight: -0.45, label: 'Stable Tenure (8+ years)' };
  } else {
    weights['yearsAtCompany'] = { weight: -0.1, label: 'Standard Tenure' };
  }

  // 7. Age
  if (age < 26) {
    weights['age'] = { weight: 0.75, label: 'Younger Demographic (<26 years)' };
  } else if (age < 32) {
    weights['age'] = { weight: 0.3, label: 'Early-Career Demographic' };
  } else if (age > 48) {
    weights['age'] = { weight: -0.5, label: 'Senior Demographic (>48 years)' };
  } else {
    weights['age'] = { weight: -0.1, label: 'Mid-Career Demographic' };
  }

  // 8. Department & Role
  let deptWeight = 0;
  let deptLabel = 'Standard Department';
  if (department === 'Sales') {
    deptWeight = 0.25;
    deptLabel = 'Sales Department';
  } else if (department === 'Human Resources') {
    deptWeight = 0.3;
    deptLabel = 'HR Department';
  } else {
    deptWeight = -0.15;
    deptLabel = 'R&D Department';
  }

  let roleWeight = 0;
  let roleLabel = 'Standard Job Role';
  if (jobRole === 'Sales Representative') {
    roleWeight = 0.55;
    roleLabel = 'Sales Representative Role';
  } else if (jobRole === 'Laboratory Technician') {
    roleWeight = 0.3;
    roleLabel = 'Laboratory Technician Role';
  } else if (jobRole === 'Manager' || jobRole === 'Research Director') {
    roleWeight = -0.7;
    roleLabel = 'Leadership Role';
  } else if (jobRole === 'Manufacturing Director') {
    roleWeight = -0.4;
    roleLabel = 'Manufacturing Director Role';
  }

  weights['roleAndDept'] = { weight: deptWeight + roleWeight, label: `${roleLabel} in ${deptLabel}` };

  // Calculate sum of weights for log odds
  let logOdds = intercept;
  for (const key in weights) {
    logOdds += weights[key].weight;
  }

  // Calculate probability using logistic sigmoid function
  const probability = 1 / (1 + Math.exp(-logOdds));
  const riskScore = Math.round(probability * 100);

  // Compute SHAP values (Local Feature Attributions)
  // For each feature, its SHAP value in probability space is the probability with the feature
  // minus the probability without the feature (setting its weight to 0)
  const shapValues: ShapValue[] = [];
  for (const key in weights) {
    const w = weights[key].weight;
    const logOddsWithout = logOdds - w;
    const probWithout = 1 / (1 + Math.exp(-logOddsWithout));
    const shapVal = (probability - probWithout) * 100; // in percentage points
    shapValues.push({
      feature: key,
      label: weights[key].label,
      value: parseFloat(shapVal.toFixed(1)),
    });
  }

  // Sort shap values by impact
  // Positive SHAP means it increases attrition (risk factor)
  // Negative SHAP means it decreases attrition (retention factor)
  const sortedShap = [...shapValues].sort((a, b) => b.value - a.value);

  const topRiskFactors = sortedShap
    .filter((s) => s.value > 1.5)
    .map((s) => s.label);

  const topRetentionFactors = [...sortedShap]
    .reverse()
    .filter((s) => s.value < -1.5)
    .map((s) => s.label);

  // Generate actionable recommendations based on risk factors
  const recommendations: string[] = [];
  
  if (overtime === 'Yes' && weights['overtime'].weight > 0) {
    recommendations.push('Reduce overtime workload and evaluate resource allocation in the team.');
  }
  if (jobSatisfaction <= 2) {
    recommendations.push('Schedule an HR check-in/career conversation to review job role alignment.');
  }
  if (workLifeBalance <= 2) {
    recommendations.push('Provide flexible scheduling options, remote-work opportunities, or cap travel times.');
  }
  if (monthlyIncome < 5000) {
    recommendations.push('Conduct a compensation review against market salary benchmarks.');
  }
  if (distanceFromHome > 12) {
    recommendations.push('Explore hybrid workspace options or provide commute stipends.');
  }
  if (yearsAtCompany < 2) {
    recommendations.push('Enroll in a structured mentorship program to increase early engagement.');
  }

  // Fallback default recommendations if none triggered
  if (recommendations.length === 0) {
    recommendations.push('Maintain current employee development track and reward tenure.');
  }

  const prediction = probability >= 0.5 ? 'Leave' : 'Stay';
  
  let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
  if (riskScore >= 70) {
    riskLevel = 'High';
  } else if (riskScore >= 30) {
    riskLevel = 'Medium';
  }

  return {
    prediction,
    probability: parseFloat(probability.toFixed(3)),
    riskLevel,
    riskScore,
    shapValues: sortedShap,
    topRiskFactors: topRiskFactors.slice(0, 3),
    topRetentionFactors: topRetentionFactors.slice(0, 3),
    recommendations,
  };
}
