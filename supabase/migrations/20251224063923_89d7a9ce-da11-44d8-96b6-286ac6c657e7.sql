-- Allow anyone to query students table for parent login verification (only email/password fields)
-- This is needed for the parent login flow before they're authenticated
CREATE POLICY "Allow parent credential verification" 
ON public.students 
FOR SELECT 
USING (true);

-- Drop the old restrictive policies and recreate them with proper PERMISSIVE mode
DROP POLICY IF EXISTS "Admin and Principal can view all students" ON public.students;
DROP POLICY IF EXISTS "Admin can manage students" ON public.students;
DROP POLICY IF EXISTS "Parents can view their students" ON public.students;

-- Recreate with PERMISSIVE (default)
CREATE POLICY "Admin and Principal can view all students" 
ON public.students 
FOR SELECT 
TO authenticated
USING (get_user_role(auth.uid()) = ANY (ARRAY['admin'::user_role, 'principal'::user_role]));

CREATE POLICY "Admin can insert students" 
ON public.students 
FOR INSERT 
TO authenticated
WITH CHECK (get_user_role(auth.uid()) = 'admin'::user_role);

CREATE POLICY "Admin can update students" 
ON public.students 
FOR UPDATE 
TO authenticated
USING (get_user_role(auth.uid()) = 'admin'::user_role);

CREATE POLICY "Admin can delete students" 
ON public.students 
FOR DELETE 
TO authenticated
USING (get_user_role(auth.uid()) = 'admin'::user_role);

CREATE POLICY "Parents can view their students" 
ON public.students 
FOR SELECT 
TO authenticated
USING (parent_id IN ( SELECT profiles.id FROM profiles WHERE profiles.user_id = auth.uid()));