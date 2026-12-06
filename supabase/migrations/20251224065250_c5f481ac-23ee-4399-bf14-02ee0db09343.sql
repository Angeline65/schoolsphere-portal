-- Drop existing parent RLS policies for marks, attendance, and fee_records
DROP POLICY IF EXISTS "Parents can view their students marks" ON public.marks;
DROP POLICY IF EXISTS "Parents can view their students attendance" ON public.attendance;
DROP POLICY IF EXISTS "Parents can view their students fees" ON public.fee_records;

-- Create function to check if a user is parent of a student by email
CREATE OR REPLACE FUNCTION public.is_parent_of_student(student_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.students s
    JOIN public.profiles p ON (s.parent_id = p.id OR s.parent_email = p.email)
    WHERE s.id = student_uuid
    AND p.user_id = auth.uid()
  )
$$;

-- Create new RLS policies that check both parent_id and parent_email
CREATE POLICY "Parents can view their students marks" 
ON public.marks 
FOR SELECT 
TO authenticated
USING (public.is_parent_of_student(student_id));

CREATE POLICY "Parents can view their students attendance" 
ON public.attendance 
FOR SELECT 
TO authenticated
USING (public.is_parent_of_student(student_id));

CREATE POLICY "Parents can view their students fees" 
ON public.fee_records 
FOR SELECT 
TO authenticated
USING (public.is_parent_of_student(student_id));

-- Also update the students RLS policy for parents
DROP POLICY IF EXISTS "Parents can view their students" ON public.students;

CREATE POLICY "Parents can view their students" 
ON public.students 
FOR SELECT 
TO authenticated
USING (
  parent_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  OR parent_email IN (SELECT email FROM profiles WHERE user_id = auth.uid())
);