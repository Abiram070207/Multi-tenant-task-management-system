🔴 0. Common Fields (ALL TESTS — Mandatory)

If you skip standardization here, your entire system collapses.

## Common Fields (All Tests)

- patient_id
- patient_name
- age
- sex
- referring_doctor
- lab_id
- sample_id
- sample_type (EDTA Blood / Serum / Urine / Plasma)
- collection_datetime
- received_datetime
- processed_datetime
- technician_name
- machine_used
- method_used
- test_status (Pending / Completed / Verified)
- remarks
- abnormal_flag (Normal / High / Low / Critical)
🩸 1. Complete Blood Count (CBC)

Based on page 1 of your report — this is NOT just “one test”, it’s a full panel.

## CBC Fields

### RBC Panel
- hemoglobin (g/dL)
- rbc_count (million/cmm)
- hematocrit (%)
- mcv (fL)
- mch (pg)
- mchc (g/dL)
- rdw_cv (%)

### WBC Panel
- total_wbc_count (/cmm)

#### Differential Count (%)
- neutrophils_percent
- lymphocytes_percent
- eosinophils_percent
- monocytes_percent
- basophils_percent

#### Absolute Count (/cmm)
- neutrophils_absolute
- lymphocytes_absolute
- eosinophils_absolute
- monocytes_absolute
- basophils_absolute

### Platelets
- platelet_count (/cmm)
- mpv (fL)

### Peripheral Smear
- rbc_morphology (text)
- wbc_morphology (text)
- platelet_morphology (text)
- parasites (Detected / Not Detected)

### ESR
- esr (mm/hr)
🩸 2. Blood Sugar (Fasting)
## Blood Sugar (Fasting)

- fasting_blood_sugar (mg/dL)
- method (e.g., GOD-POD)
- fasting_status_confirmed (Yes/No)
🧪 3. Lipid Profile

From page 3

## Lipid Profile

- total_cholesterol (mg/dL)
- triglycerides (mg/dL)
- hdl_cholesterol (mg/dL)
- ldl_cholesterol (mg/dL)
- vldl (mg/dL)
- chol_hdl_ratio
- ldl_hdl_ratio

- method (text)
🧪 4. Liver Function Test (LFT)

From page 8 & 11

## Liver Function Test

### Proteins
- total_protein (g/dL)
- albumin (g/dL)
- globulin (g/dL)
- ag_ratio

### Bilirubin
- total_bilirubin (mg/dL)
- conjugated_bilirubin (mg/dL)
- unconjugated_bilirubin (mg/dL)
- delta_bilirubin (mg/dL)

### Enzymes
- sgpt_alt (U/L)
- sgot_ast (U/L)
🧪 5. Kidney Function Test (KFT)

From page 11

## Kidney Function Test

- creatinine (mg/dL)
- urea (mg/dL)
- blood_urea_nitrogen (mg/dL)
- uric_acid (mg/dL)
- calcium (mg/dL)

### Electrolytes
- sodium (mmol/L)
- potassium (mmol/L)
- chloride (mmol/L)
🧪 6. Thyroid Profile (T3, T4, TSH)

From page 6

## Thyroid Profile

- t3 (ng/mL)
- t4 (µg/dL or mg/mL depending on lab standard)
- tsh (µIU/mL)

- method (Chemiluminescence)
🚽 7. Urine Routine & Microscopy

From page 19

## Urine Routine & Microscopy

### Physical Examination
- colour
- clarity
- pH
- specific_gravity

### Chemical Examination
- glucose (Present/Absent)
- protein (Present/Absent)
- bilirubin (Present/Absent)
- urobilinogen (Present/Absent)
- ketones (Present/Absent)
- nitrite (Present/Absent)

### Microscopy
- pus_cells (/hpf)
- red_blood_cells (/hpf)
- epithelial_cells (/hpf)
- casts (Present/Absent)
- crystals (Present/Absent)
- amorphous_material (Present/Absent)
🩻 8. X-Ray Chest PA View

Don’t let technicians freestyle reports. Force structure.

## X-Ray Chest PA View

- image_id
- radiographer_name
- image_quality (Good / Poor / Repeat needed)

### Findings
- lung_fields (Normal / Abnormal)
- cardiac_size (Normal / Enlarged)
- diaphragm (Normal / Elevated / Flattened)
- costophrenic_angles (Clear / Blunted)
- mediastinum (Normal / Shifted)

- impression (text)
- radiologist_name
❤️ 9. ECG
## ECG

- heart_rate (bpm)
- rhythm (Normal / Irregular)
- pr_interval (ms)
- qrs_duration (ms)
- qt_interval (ms)

### Findings
- st_elevation (Yes/No)
- st_depression (Yes/No)
- t_wave_abnormality (Yes/No)

- interpretation (text)
- cardiologist_name
🩻 10. Ultrasound Abdomen
## Ultrasound Abdomen

- liver_size
- liver_echo_texture
- gallbladder (Normal / Stones / Sludge)
- pancreas (Normal / Abnormal)
- spleen_size
- kidneys (Normal / Stones / Hydronephrosis)
- urinary_bladder (Normal / Abnormal)

- free_fluid (Present/Absent)

- impression (text)
- radiologist_name