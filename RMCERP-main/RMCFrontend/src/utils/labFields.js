export const LAB_TEST_FIELDS = {
  'Complete Blood Count (CBC)': {
    sections: [
      {
        title: 'RBC Panel',
        fields: [
          { name: 'hemoglobin', label: 'Hemoglobin', unit: 'g/dL', type: 'number' },
          { name: 'rbc_count', label: 'RBC Count', unit: 'million/cmm', type: 'number' },
          { name: 'hematocrit', label: 'Hematocrit', unit: '%', type: 'number' },
          { name: 'mcv', label: 'MCV', unit: 'fL', type: 'number' },
          { name: 'mch', label: 'MCH', unit: 'pg', type: 'number' },
          { name: 'mchc', label: 'MCHC', unit: 'g/dL', type: 'number' },
          { name: 'rdw_cv', label: 'RDW-CV', unit: '%', type: 'number' }
        ]
      },
      {
        title: 'WBC Panel',
        fields: [
          { name: 'total_wbc_count', label: 'Total WBC Count', unit: '/cmm', type: 'number' },
          { name: 'neutrophils_percent', label: 'Neutrophils', unit: '%', type: 'number' },
          { name: 'lymphocytes_percent', label: 'Lymphocytes', unit: '%', type: 'number' },
          { name: 'eosinophils_percent', label: 'Eosinophils', unit: '%', type: 'number' },
          { name: 'monocytes_percent', label: 'Monocytes', unit: '%', type: 'number' },
          { name: 'basophils_percent', label: 'Basophils', unit: '%', type: 'number' }
        ]
      },
      {
        title: 'Platelets',
        fields: [
          { name: 'platelet_count', label: 'Platelet Count', unit: '/cmm', type: 'number' },
          { name: 'mpv', label: 'MPV', unit: 'fL', type: 'number' }
        ]
      },
      {
        title: 'Others',
        fields: [
          { name: 'esr', label: 'ESR', unit: 'mm/hr', type: 'number' },
          { name: 'parasites', label: 'Parasites', type: 'select', options: ['Not Detected', 'Detected'] }
        ]
      }
    ]
  },
  'Blood Sugar (Fasting)': {
    sections: [
      {
        title: 'Readings',
        fields: [
          { name: 'fasting_blood_sugar', label: 'Fasting Blood Sugar', unit: 'mg/dL', type: 'number' },
          { name: 'method', label: 'Method', type: 'text', defaultValue: 'GOD-POD' },
          { name: 'fasting_status_confirmed', label: 'Fasting Status Confirmed', type: 'select', options: ['Yes', 'No'] }
        ]
      }
    ]
  },
  'Lipid Profile': {
    sections: [
      {
        title: 'Lipid Panel',
        fields: [
          { name: 'total_cholesterol', label: 'Total Cholesterol', unit: 'mg/dL', type: 'number' },
          { name: 'triglycerides', label: 'Triglycerides', unit: 'mg/dL', type: 'number' },
          { name: 'hdl_cholesterol', label: 'HDL Cholesterol', unit: 'mg/dL', type: 'number' },
          { name: 'ldl_cholesterol', label: 'LDL Cholesterol', unit: 'mg/dL', type: 'number' },
          { name: 'vldl', label: 'VLDL', unit: 'mg/dL', type: 'number' },
          { name: 'chol_hdl_ratio', label: 'CHOL/HDL Ratio', type: 'number' }
        ]
      }
    ]
  },
  'Liver Function Test (LFT)': {
    sections: [
      {
        title: 'Proteins',
        fields: [
          { name: 'total_protein', label: 'Total Protein', unit: 'g/dL', type: 'number' },
          { name: 'albumin', label: 'Albumin', unit: 'g/dL', type: 'number' },
          { name: 'globulin', label: 'Globulin', unit: 'g/dL', type: 'number' }
        ]
      },
      {
        title: 'Bilirubin',
        fields: [
          { name: 'total_bilirubin', label: 'Total Bilirubin', unit: 'mg/dL', type: 'number' },
          { name: 'conjugated_bilirubin', label: 'Conjugated Bilirubin', unit: 'mg/dL', type: 'number' },
          { name: 'unconjugated_bilirubin', label: 'Unconjugated Bilirubin', unit: 'mg/dL', type: 'number' }
        ]
      },
      {
        title: 'Enzymes',
        fields: [
          { name: 'sgpt_alt', label: 'SGPT (ALT)', unit: 'U/L', type: 'number' },
          { name: 'sgot_ast', label: 'SGOT (AST)', unit: 'U/L', type: 'number' }
        ]
      }
    ]
  },
  'Kidney Function Test (KFT)': {
    sections: [
      {
        title: 'Kidney Panel',
        fields: [
          { name: 'creatinine', label: 'Creatinine', unit: 'mg/dL', type: 'number' },
          { name: 'urea', label: 'Urea', unit: 'mg/dL', type: 'number' },
          { name: 'uric_acid', label: 'Uric Acid', unit: 'mg/dL', type: 'number' },
          { name: 'sodium', label: 'Sodium', unit: 'mmol/L', type: 'number' },
          { name: 'potassium', label: 'Potassium', unit: 'mmol/L', type: 'number' },
          { name: 'chloride', label: 'Chloride', unit: 'mmol/L', type: 'number' }
        ]
      }
    ]
  },
  'Thyroid Profile (T3, T4, TSH)': {
    sections: [
      {
        title: 'Thyroid Panel',
        fields: [
          { name: 't3', label: 'T3', unit: 'ng/mL', type: 'number' },
          { name: 't4', label: 'T4', unit: 'µg/dL', type: 'number' },
          { name: 'tsh', label: 'TSH', unit: 'µIU/mL', type: 'number' },
          { name: 'method', label: 'Method', type: 'text', defaultValue: 'Chemiluminescence' }
        ]
      }
    ]
  },
  'Urine Routine & Microscopy': {
    sections: [
      {
        title: 'Physical & Chemical',
        fields: [
          { name: 'colour', label: 'Colour', type: 'text' },
          { name: 'pH', label: 'pH', type: 'number' },
          { name: 'specific_gravity', label: 'Specific Gravity', type: 'number' },
          { name: 'glucose', label: 'Glucose', type: 'select', options: ['Absent', 'Present'] },
          { name: 'protein', label: 'Protein', type: 'select', options: ['Absent', 'Present'] },
          { name: 'ketones', label: 'Ketones', type: 'select', options: ['Absent', 'Present'] }
        ]
      },
      {
        title: 'Microscopy',
        fields: [
          { name: 'pus_cells', label: 'Pus Cells', unit: '/hpf', type: 'number' },
          { name: 'rbc', label: 'RBCs', unit: '/hpf', type: 'number' },
          { name: 'epithelial_cells', label: 'Epithelial Cells', unit: '/hpf', type: 'number' }
        ]
      }
    ]
  },
  'X-Ray Chest PA View': {
    sections: [
      {
        title: 'Imaging Details',
        fields: [
          { name: 'image_quality', label: 'Image Quality', type: 'select', options: ['Good', 'Poor', 'Repeat Needed'] },
          { name: 'radiographer_name', label: 'Radiographer Name', type: 'text' }
        ]
      },
      {
        title: 'Findings',
        fields: [
          { name: 'lung_fields', label: 'Lung Fields', type: 'select', options: ['Normal', 'Abnormal'] },
          { name: 'cardiac_size', label: 'Cardiac Size', type: 'select', options: ['Normal', 'Enlarged'] },
          { name: 'impression', label: 'Impression', type: 'textarea' }
        ]
      }
    ]
  },
  'ECG': {
    sections: [
      {
        title: 'Readings',
        fields: [
          { name: 'heart_rate', label: 'Heart Rate', unit: 'bpm', type: 'number' },
          { name: 'rhythm', label: 'Rhythm', type: 'select', options: ['Normal', 'Irregular'] },
          { name: 'st_elevation', label: 'ST Elevation', type: 'select', options: ['No', 'Yes'] },
          { name: 'interpretation', label: 'Interpretation', type: 'textarea' }
        ]
      }
    ]
  },
  'Ultrasound Abdomen': {
    sections: [
      {
        title: 'Findings',
        fields: [
          { name: 'liver_size', label: 'Liver Size', type: 'text' },
          { name: 'gallbladder', label: 'Gallbladder', type: 'select', options: ['Normal', 'Stones', 'Sludge'] },
          { name: 'kidneys', label: 'Kidneys', type: 'select', options: ['Normal', 'Stones', 'Hydronephrosis'] },
          { name: 'impression', label: 'Impression', type: 'textarea' }
        ]
      }
    ]
  }
};

export const COMMON_LAB_FIELDS = [
  { name: 'sample_id', label: 'Sample ID', type: 'text' },
  { name: 'technician_name', label: 'Technician Name', type: 'select', isTechnician: true },
  { name: 'machine_used', label: 'Machine/Equipment', type: 'text' },
  { name: 'method_used', label: 'Method Used', type: 'text' },
  { name: 'remarks', label: 'General Remarks', type: 'textarea' },
  { name: 'abnormal_flag', label: 'Status Flag', type: 'select', options: ['Normal', 'High', 'Low', 'Critical'] }
];
