-- Add parent_email and parent_password columns to students table for credential visibility
ALTER TABLE public.students ADD COLUMN parent_email text;
ALTER TABLE public.students ADD COLUMN parent_password text;

-- Insert dummy staff members
INSERT INTO public.staff (name, designation, department, email, phone, salary) VALUES
  ('Dr. Rajesh Kumar', 'Principal', 'Administration', 'principal@school.edu', '9876543210', 85000),
  ('Mrs. Priya Sharma', 'Vice Principal', 'Administration', 'vp@school.edu', '9876543211', 65000),
  ('Mr. Anil Verma', 'Mathematics Teacher', 'Mathematics', 'anil.verma@school.edu', '9876543212', 45000),
  ('Mrs. Sunita Patel', 'Science Teacher', 'Science', 'sunita.patel@school.edu', '9876543213', 45000),
  ('Mr. Vikram Singh', 'English Teacher', 'English', 'vikram.singh@school.edu', '9876543214', 42000),
  ('Mrs. Kavita Reddy', 'Hindi Teacher', 'Hindi', 'kavita.reddy@school.edu', '9876543215', 40000),
  ('Mr. Ramesh Gupta', 'Physical Education', 'Sports', 'ramesh.gupta@school.edu', '9876543216', 38000),
  ('Mrs. Meena Joshi', 'Computer Teacher', 'Computer Science', 'meena.joshi@school.edu', '9876543217', 48000),
  ('Mr. Suresh Yadav', 'Lab Assistant', 'Science', 'suresh.yadav@school.edu', '9876543218', 25000),
  ('Mrs. Geeta Mishra', 'Librarian', 'Library', 'geeta.mishra@school.edu', '9876543219', 28000);

-- Insert 10 dummy students with parent credentials
INSERT INTO public.students (name, roll_number, class, section, admission_date, parent_email, parent_password) VALUES
  ('Aarav Sharma', 'STU001', '10', 'A', '2023-04-01', 'parent.aarav@email.com', 'Parent@123'),
  ('Priya Patel', 'STU002', '10', 'A', '2023-04-01', 'parent.priya@email.com', 'Parent@123'),
  ('Arjun Singh', 'STU003', '10', 'B', '2023-04-01', 'parent.arjun@email.com', 'Parent@123'),
  ('Ananya Gupta', 'STU004', '9', 'A', '2023-04-01', 'parent.ananya@email.com', 'Parent@123'),
  ('Rohan Kumar', 'STU005', '9', 'A', '2023-04-01', 'parent.rohan@email.com', 'Parent@123'),
  ('Ishita Reddy', 'STU006', '9', 'B', '2023-04-01', 'parent.ishita@email.com', 'Parent@123'),
  ('Karan Verma', 'STU007', '8', 'A', '2023-04-01', 'parent.karan@email.com', 'Parent@123'),
  ('Sneha Joshi', 'STU008', '8', 'A', '2023-04-01', 'parent.sneha@email.com', 'Parent@123'),
  ('Aditya Mishra', 'STU009', '8', 'B', '2023-04-01', 'parent.aditya@email.com', 'Parent@123'),
  ('Divya Yadav', 'STU010', '7', 'A', '2023-04-01', 'parent.divya@email.com', 'Parent@123');

-- Insert attendance records for students
INSERT INTO public.attendance (student_id, date, status)
SELECT s.id, d.date, 
  CASE 
    WHEN random() < 0.85 THEN 'present'
    WHEN random() < 0.95 THEN 'late'
    ELSE 'absent'
  END
FROM public.students s
CROSS JOIN (
  SELECT generate_series(
    CURRENT_DATE - INTERVAL '30 days',
    CURRENT_DATE - INTERVAL '1 day',
    INTERVAL '1 day'
  )::date as date
) d
WHERE EXTRACT(DOW FROM d.date) NOT IN (0, 6);

-- Insert marks for students
INSERT INTO public.marks (student_id, subject, exam_type, marks_obtained, total_marks)
SELECT s.id, subject, exam_type, 
  CASE 
    WHEN exam_type = 'Unit Test' THEN floor(random() * 15 + 10)::int
    WHEN exam_type = 'Mid Term' THEN floor(random() * 30 + 40)::int
    ELSE floor(random() * 20 + 75)::int
  END,
  CASE 
    WHEN exam_type = 'Unit Test' THEN 25
    WHEN exam_type = 'Mid Term' THEN 80
    ELSE 100
  END
FROM public.students s
CROSS JOIN (VALUES ('Mathematics'), ('Science'), ('English'), ('Hindi'), ('Social Studies')) AS subjects(subject)
CROSS JOIN (VALUES ('Unit Test'), ('Mid Term'), ('Final Exam')) AS exams(exam_type);

-- Insert fee records for students
INSERT INTO public.fee_records (student_id, fee_type_id, amount, due_date, status, paid_date, receipt_number)
SELECT 
  s.id,
  ft.id,
  CASE ft.name
    WHEN 'School Fees' THEN 15000
    WHEN 'Hostel Fees' THEN 8000
    WHEN 'Bus Fees' THEN 3000
    WHEN 'Admission Fees' THEN 5000
    WHEN 'Dhobi Fees' THEN 500
    WHEN 'Books Fee' THEN 2500
    ELSE 1000
  END,
  CURRENT_DATE + INTERVAL '30 days',
  CASE WHEN random() < 0.6 THEN 'paid' ELSE 'pending' END,
  CASE WHEN random() < 0.6 THEN CURRENT_DATE - INTERVAL '5 days' ELSE NULL END,
  CASE WHEN random() < 0.6 THEN 'REC-' || floor(random() * 10000 + 1000)::text ELSE NULL END
FROM public.students s
CROSS JOIN public.fee_types ft
WHERE random() < 0.5;