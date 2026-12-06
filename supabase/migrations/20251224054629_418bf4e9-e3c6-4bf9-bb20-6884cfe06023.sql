-- Create user roles enum
CREATE TYPE public.user_role AS ENUM ('parent', 'admin', 'principal');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'parent',
  email TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create students table
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  roll_number TEXT NOT NULL UNIQUE,
  class TEXT NOT NULL,
  section TEXT,
  parent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  admission_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create attendance table
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(student_id, date)
);

-- Create marks table
CREATE TABLE public.marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  exam_type TEXT NOT NULL,
  marks_obtained INTEGER NOT NULL,
  total_marks INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create fee_types table
CREATE TABLE public.fee_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Insert default fee types
INSERT INTO public.fee_types (name, description) VALUES
  ('School Fees', 'Regular tuition fees'),
  ('Hostel Fees', 'Accommodation charges'),
  ('Bus Fees', 'Transportation charges'),
  ('Admission Fees', 'One-time admission charges'),
  ('Dhobi Fees', 'Laundry services'),
  ('Books Fee', 'Textbooks and study materials'),
  ('Other Fees', 'Miscellaneous charges');

-- Create fee_records table
CREATE TABLE public.fee_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  fee_type_id UUID REFERENCES public.fee_types(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  receipt_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create staff table
CREATE TABLE public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  department TEXT,
  salary DECIMAL(10,2) NOT NULL,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create salary_records table
CREATE TABLE public.salary_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID REFERENCES public.staff(id) ON DELETE CASCADE NOT NULL,
  month TEXT NOT NULL,
  year INTEGER NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  paid_date DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(staff_id, month, year)
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_records ENABLE ROW LEVEL SECURITY;

-- Create helper function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid UUID)
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE user_id = user_uuid LIMIT 1;
$$;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admin and Principal can view all profiles" ON public.profiles
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Allow insert for new users" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Students policies
CREATE POLICY "Parents can view their students" ON public.students
  FOR SELECT USING (
    parent_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Admin and Principal can view all students" ON public.students
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Admin can manage students" ON public.students
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Attendance policies
CREATE POLICY "Parents can view their students attendance" ON public.attendance
  FOR SELECT USING (
    student_id IN (
      SELECT s.id FROM public.students s
      JOIN public.profiles p ON s.parent_id = p.id
      WHERE p.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin and Principal can view all attendance" ON public.attendance
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Admin can manage attendance" ON public.attendance
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Marks policies
CREATE POLICY "Parents can view their students marks" ON public.marks
  FOR SELECT USING (
    student_id IN (
      SELECT s.id FROM public.students s
      JOIN public.profiles p ON s.parent_id = p.id
      WHERE p.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin and Principal can view all marks" ON public.marks
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Admin can manage marks" ON public.marks
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Fee types policies
CREATE POLICY "All authenticated can view fee types" ON public.fee_types
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admin can manage fee types" ON public.fee_types
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Fee records policies
CREATE POLICY "Parents can view their students fees" ON public.fee_records
  FOR SELECT USING (
    student_id IN (
      SELECT s.id FROM public.students s
      JOIN public.profiles p ON s.parent_id = p.id
      WHERE p.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin and Principal can view all fees" ON public.fee_records
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Admin can manage fee records" ON public.fee_records
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Staff policies
CREATE POLICY "Admin and Principal can view staff" ON public.staff
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Admin can manage staff" ON public.staff
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Salary records policies
CREATE POLICY "Admin and Principal can view salaries" ON public.salary_records
  FOR SELECT USING (public.get_user_role(auth.uid()) IN ('admin', 'principal'));

CREATE POLICY "Admin can manage salaries" ON public.salary_records
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Create trigger for profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'full_name', 'User'),
    new.email,
    COALESCE((new.raw_user_meta_data ->> 'role')::user_role, 'parent')
  );
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();