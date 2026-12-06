import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  UserCheck, LogOut, DollarSign, Users, GraduationCap, 
  Plus, Receipt, Briefcase, BookOpen, Bus, Home, Shirt
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import SearchBar from "@/components/SearchBar";
import { motion } from "framer-motion";

interface FeeType { id: string; name: string; description: string | null; }
interface Student { id: string; name: string; roll_number: string; class: string; section: string | null; }
interface Staff { id: string; name: string; designation: string; department: string | null; salary: number; }
interface FeeRecord { id: string; student_id: string; fee_type_id: string; amount: number; due_date: string; status: string; students: { name: string; roll_number: string } | null; fee_types: { name: string } | null; }

const AdminDashboard = () => {
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  
  // Search states
  const [studentSearch, setStudentSearch] = useState("");
  const [staffSearch, setStaffSearch] = useState("");
  
  // Form states
  const [selectedFeeType, setSelectedFeeType] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [feeAmount, setFeeAmount] = useState("");
  const [feeDueDate, setFeeDueDate] = useState("");
  const [isAddingFee, setIsAddingFee] = useState(false);
  
  // Student form
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentRoll, setNewStudentRoll] = useState("");
  const [newStudentClass, setNewStudentClass] = useState("");
  const [newStudentSection, setNewStudentSection] = useState("");
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  
  // Staff form
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffDesignation, setNewStaffDesignation] = useState("");
  const [newStaffDepartment, setNewStaffDepartment] = useState("");
  const [newStaffSalary, setNewStaffSalary] = useState("");
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  
  // Marks form
  const [marksStudent, setMarksStudent] = useState("");
  const [marksSubject, setMarksSubject] = useState("");
  const [marksExamType, setMarksExamType] = useState("");
  const [marksObtained, setMarksObtained] = useState("");
  const [marksTotal, setMarksTotal] = useState("");
  const [isAddingMarks, setIsAddingMarks] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/admin/auth"); return; }
      const { data: profile } = await supabase.from("profiles").select("full_name").eq("user_id", session.user.id).maybeSingle();
      if (profile) setUserName(profile.full_name);
      await fetchData();
      setLoading(false);
    };
    checkAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => { if (!session) navigate("/admin/auth"); });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchData = async () => {
    const [feeTypesRes, studentsRes, staffRes, feeRecordsRes] = await Promise.all([
      supabase.from("fee_types").select("*"),
      supabase.from("students").select("*").order("name"),
      supabase.from("staff").select("*").order("name"),
      supabase.from("fee_records").select("*, students(name, roll_number), fee_types(name)").order("created_at", { ascending: false }).limit(50),
    ]);
    if (feeTypesRes.data) setFeeTypes(feeTypesRes.data);
    if (studentsRes.data) setStudents(studentsRes.data);
    if (staffRes.data) setStaff(staffRes.data);
    if (feeRecordsRes.data) setFeeRecords(feeRecordsRes.data as FeeRecord[]);
  };

  const handleLogout = async () => { await supabase.auth.signOut(); toast({ title: "Logged out successfully" }); navigate("/admin/auth"); };

  const addFeeRecord = async () => {
    if (!selectedStudent || !selectedFeeType || !feeAmount || !feeDueDate) { toast({ title: "Please fill all fields", variant: "destructive" }); return; }
    setIsAddingFee(true);
    const { error } = await supabase.from("fee_records").insert({ student_id: selectedStudent, fee_type_id: selectedFeeType, amount: parseFloat(feeAmount), due_date: feeDueDate });
    if (error) toast({ title: "Error adding fee", description: error.message, variant: "destructive" });
    else { toast({ title: "Fee record added successfully" }); setSelectedStudent(""); setSelectedFeeType(""); setFeeAmount(""); setFeeDueDate(""); fetchData(); }
    setIsAddingFee(false);
  };

  const addStudent = async () => {
    if (!newStudentName || !newStudentRoll || !newStudentClass) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    setIsAddingStudent(true);
    const { error } = await supabase.from("students").insert({ name: newStudentName, roll_number: newStudentRoll, class: newStudentClass, section: newStudentSection || null });
    if (error) toast({ title: "Error adding student", description: error.message, variant: "destructive" });
    else { toast({ title: "Student added successfully" }); setNewStudentName(""); setNewStudentRoll(""); setNewStudentClass(""); setNewStudentSection(""); fetchData(); }
    setIsAddingStudent(false);
  };

  const addStaff = async () => {
    if (!newStaffName || !newStaffDesignation || !newStaffSalary) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    setIsAddingStaff(true);
    const { error } = await supabase.from("staff").insert({ name: newStaffName, designation: newStaffDesignation, department: newStaffDepartment || null, salary: parseFloat(newStaffSalary) });
    if (error) toast({ title: "Error adding staff", description: error.message, variant: "destructive" });
    else { toast({ title: "Staff member added successfully" }); setNewStaffName(""); setNewStaffDesignation(""); setNewStaffDepartment(""); setNewStaffSalary(""); fetchData(); }
    setIsAddingStaff(false);
  };

  const addMarks = async () => {
    if (!marksStudent || !marksSubject || !marksExamType || !marksObtained || !marksTotal) { toast({ title: "Please fill all fields", variant: "destructive" }); return; }
    setIsAddingMarks(true);
    const { error } = await supabase.from("marks").insert({ student_id: marksStudent, subject: marksSubject, exam_type: marksExamType, marks_obtained: parseInt(marksObtained), total_marks: parseInt(marksTotal) });
    if (error) toast({ title: "Error adding marks", description: error.message, variant: "destructive" });
    else { toast({ title: "Marks added successfully" }); setMarksStudent(""); setMarksSubject(""); setMarksExamType(""); setMarksObtained(""); setMarksTotal(""); }
    setIsAddingMarks(false);
  };

  const markFeePaid = async (feeId: string) => {
    const { error } = await supabase.from("fee_records").update({ status: "paid", paid_date: new Date().toISOString().split("T")[0] }).eq("id", feeId);
    if (error) toast({ title: "Error updating fee", description: error.message, variant: "destructive" });
    else { toast({ title: "Fee marked as paid" }); fetchData(); }
  };

  const getFeeIcon = (name: string) => {
    const icons: { [key: string]: any } = { "School Fees": DollarSign, "Hostel Fees": Home, "Bus Fees": Bus, "Admission Fees": GraduationCap, "Dhobi Fees": Shirt, "Books Fee": BookOpen, "Other Fees": Receipt };
    return icons[name] || Receipt;
  };

  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.roll_number.toLowerCase().includes(studentSearch.toLowerCase()) || s.class.toLowerCase().includes(studentSearch.toLowerCase()));
  const filteredStaff = staff.filter(s => s.name.toLowerCase().includes(staffSearch.toLowerCase()) || s.designation.toLowerCase().includes(staffSearch.toLowerCase()) || (s.department?.toLowerCase().includes(staffSearch.toLowerCase())));

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div className="p-2 rounded-lg gradient-admin" whileHover={{ scale: 1.05 }}><UserCheck className="h-5 w-5 text-primary-foreground" /></motion.div>
            <div><h1 className="font-semibold text-foreground">Administrative Portal</h1><p className="text-sm text-muted-foreground">Welcome, {userName}</p></div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}><LogOut className="h-4 w-4 mr-2" />Logout</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-admin/10"><GraduationCap className="h-5 w-5 text-admin" /></div><div><p className="text-2xl font-bold">{students.length}</p><p className="text-xs text-muted-foreground">Students</p></div></div></CardContent></Card>
          <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-admin/10"><Users className="h-5 w-5 text-admin" /></div><div><p className="text-2xl font-bold">{staff.length}</p><p className="text-xs text-muted-foreground">Staff</p></div></div></CardContent></Card>
          <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30"><DollarSign className="h-5 w-5 text-green-600" /></div><div><p className="text-2xl font-bold">{feeRecords.filter(f => f.status === "paid").length}</p><p className="text-xs text-muted-foreground">Fees Paid</p></div></div></CardContent></Card>
          <Card><CardContent className="pt-6"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30"><Receipt className="h-5 w-5 text-yellow-600" /></div><div><p className="text-2xl font-bold">{feeRecords.filter(f => f.status === "pending").length}</p><p className="text-xs text-muted-foreground">Pending Fees</p></div></div></CardContent></Card>
        </div>

        <Tabs defaultValue="fees" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="fees" className="gap-2"><DollarSign className="h-4 w-4" /><span className="hidden sm:inline">Fees</span></TabsTrigger>
            <TabsTrigger value="marks" className="gap-2"><BookOpen className="h-4 w-4" /><span className="hidden sm:inline">Marks</span></TabsTrigger>
            <TabsTrigger value="students" className="gap-2"><GraduationCap className="h-4 w-4" /><span className="hidden sm:inline">Students</span></TabsTrigger>
            <TabsTrigger value="staff" className="gap-2"><Briefcase className="h-4 w-4" /><span className="hidden sm:inline">Staff</span></TabsTrigger>
          </TabsList>

          {/* Fees Tab */}
          <TabsContent value="fees" className="space-y-4">
            <Card><CardHeader><CardTitle>Fee Types</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{feeTypes.map((type) => { const Icon = getFeeIcon(type.name); return <div key={type.id} className="p-4 rounded-lg bg-secondary/50 text-center"><Icon className="h-6 w-6 mx-auto mb-2 text-admin" /><p className="text-sm font-medium">{type.name}</p></div>; })}</div></CardContent></Card>
            <Card><CardHeader><CardTitle>Add Fee Record</CardTitle></CardHeader><CardContent><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4"><div><Label>Student</Label><Select value={selectedStudent} onValueChange={setSelectedStudent}><SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger><SelectContent>{students.map((s) => <SelectItem key={s.id} value={s.id}>{s.name} ({s.roll_number})</SelectItem>)}</SelectContent></Select></div><div><Label>Fee Type</Label><Select value={selectedFeeType} onValueChange={setSelectedFeeType}><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger><SelectContent>{feeTypes.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Amount (₹)</Label><Input type="number" placeholder="5000" value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)} /></div><div><Label>Due Date</Label><Input type="date" value={feeDueDate} onChange={(e) => setFeeDueDate(e.target.value)} /></div><div className="flex items-end"><Button onClick={addFeeRecord} disabled={isAddingFee} className="w-full gradient-admin"><Plus className="h-4 w-4 mr-2" />Add Fee</Button></div></div></CardContent></Card>
            <Card><CardHeader><CardTitle>Recent Fee Records</CardTitle></CardHeader><CardContent>{feeRecords.length === 0 ? <p className="text-muted-foreground text-center py-8">No fee records yet.</p> : <div className="space-y-3">{feeRecords.slice(0, 10).map((fee) => <div key={fee.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50"><div><p className="font-medium">{fee.students?.name || "Unknown"}</p><p className="text-sm text-muted-foreground">{fee.fee_types?.name} | Due: {new Date(fee.due_date).toLocaleDateString()}</p></div><div className="flex items-center gap-3"><div className="text-right"><p className="font-bold">₹{fee.amount.toLocaleString()}</p><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${fee.status === "paid" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"}`}>{fee.status}</span></div>{fee.status !== "paid" && <Button size="sm" variant="outline" onClick={() => markFeePaid(fee.id)}>Mark Paid</Button>}</div></div>)}</div>}</CardContent></Card>
          </TabsContent>

          {/* Marks Tab */}
          <TabsContent value="marks" className="space-y-4">
            <Card><CardHeader><CardTitle>Add Student Marks</CardTitle><CardDescription>Enter exam marks for students</CardDescription></CardHeader><CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                <div><Label>Student</Label><Select value={marksStudent} onValueChange={setMarksStudent}><SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger><SelectContent>{students.map((s) => <SelectItem key={s.id} value={s.id}>{s.name} ({s.class})</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Subject</Label><Select value={marksSubject} onValueChange={setMarksSubject}><SelectTrigger><SelectValue placeholder="Subject" /></SelectTrigger><SelectContent><SelectItem value="Mathematics">Mathematics</SelectItem><SelectItem value="Science">Science</SelectItem><SelectItem value="English">English</SelectItem><SelectItem value="Hindi">Hindi</SelectItem><SelectItem value="Social Studies">Social Studies</SelectItem><SelectItem value="Computer Science">Computer Science</SelectItem><SelectItem value="Physics">Physics</SelectItem><SelectItem value="Chemistry">Chemistry</SelectItem><SelectItem value="Biology">Biology</SelectItem></SelectContent></Select></div>
                <div><Label>Exam Type</Label><Select value={marksExamType} onValueChange={setMarksExamType}><SelectTrigger><SelectValue placeholder="Exam" /></SelectTrigger><SelectContent><SelectItem value="Unit Test 1">Unit Test 1</SelectItem><SelectItem value="Unit Test 2">Unit Test 2</SelectItem><SelectItem value="Mid Term">Mid Term</SelectItem><SelectItem value="Final Exam">Final Exam</SelectItem><SelectItem value="Quarterly">Quarterly</SelectItem><SelectItem value="Half Yearly">Half Yearly</SelectItem><SelectItem value="Annual">Annual</SelectItem></SelectContent></Select></div>
                <div><Label>Marks Obtained</Label><Input type="number" placeholder="85" value={marksObtained} onChange={(e) => setMarksObtained(e.target.value)} /></div>
                <div><Label>Total Marks</Label><Input type="number" placeholder="100" value={marksTotal} onChange={(e) => setMarksTotal(e.target.value)} /></div>
                <div className="flex items-end"><Button onClick={addMarks} disabled={isAddingMarks} className="w-full gradient-admin"><Plus className="h-4 w-4 mr-2" />Add Marks</Button></div>
              </div>
            </CardContent></Card>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-4">
            <Card><CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><CardTitle>Students</CardTitle><CardDescription>Manage student records</CardDescription></div><div className="flex gap-2"><SearchBar value={studentSearch} onChange={setStudentSearch} placeholder="Search students..." className="w-full sm:w-64" /><Dialog><DialogTrigger asChild><Button className="gradient-admin"><Plus className="h-4 w-4 mr-2" />Add</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Add New Student</DialogTitle></DialogHeader><div className="space-y-4 py-4"><div><Label>Full Name *</Label><Input value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} placeholder="John Doe" /></div><div><Label>Roll Number *</Label><Input value={newStudentRoll} onChange={(e) => setNewStudentRoll(e.target.value)} placeholder="2024001" /></div><div className="grid grid-cols-2 gap-4"><div><Label>Class *</Label><Input value={newStudentClass} onChange={(e) => setNewStudentClass(e.target.value)} placeholder="10" /></div><div><Label>Section</Label><Input value={newStudentSection} onChange={(e) => setNewStudentSection(e.target.value)} placeholder="A" /></div></div></div><DialogFooter><Button onClick={addStudent} disabled={isAddingStudent} className="gradient-admin">Add Student</Button></DialogFooter></DialogContent></Dialog></div></CardHeader><CardContent>{filteredStudents.length === 0 ? <p className="text-muted-foreground text-center py-8">{studentSearch ? "No students found." : "No students added yet."}</p> : <div className="grid gap-3">{filteredStudents.map((student) => <div key={student.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50"><div className="flex items-center gap-3"><div className="p-2 rounded-full bg-admin/10"><GraduationCap className="h-5 w-5 text-admin" /></div><div><p className="font-medium">{student.name}</p><p className="text-sm text-muted-foreground">Class {student.class}{student.section && `-${student.section}`} | Roll: {student.roll_number}</p></div></div></div>)}</div>}</CardContent></Card>
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff" className="space-y-4">
            <Card><CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><CardTitle>Staff Members</CardTitle><CardDescription>Manage staff and salaries</CardDescription></div><div className="flex gap-2"><SearchBar value={staffSearch} onChange={setStaffSearch} placeholder="Search staff..." className="w-full sm:w-64" /><Dialog><DialogTrigger asChild><Button className="gradient-admin"><Plus className="h-4 w-4 mr-2" />Add</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Add New Staff</DialogTitle></DialogHeader><div className="space-y-4 py-4"><div><Label>Full Name *</Label><Input value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} placeholder="Jane Smith" /></div><div><Label>Designation *</Label><Input value={newStaffDesignation} onChange={(e) => setNewStaffDesignation(e.target.value)} placeholder="Teacher" /></div><div><Label>Department</Label><Input value={newStaffDepartment} onChange={(e) => setNewStaffDepartment(e.target.value)} placeholder="Mathematics" /></div><div><Label>Monthly Salary (₹) *</Label><Input type="number" value={newStaffSalary} onChange={(e) => setNewStaffSalary(e.target.value)} placeholder="50000" /></div></div><DialogFooter><Button onClick={addStaff} disabled={isAddingStaff} className="gradient-admin">Add Staff</Button></DialogFooter></DialogContent></Dialog></div></CardHeader><CardContent>{filteredStaff.length === 0 ? <p className="text-muted-foreground text-center py-8">{staffSearch ? "No staff found." : "No staff members added yet."}</p> : <div className="grid gap-3">{filteredStaff.map((member) => <div key={member.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50"><div className="flex items-center gap-3"><div className="p-2 rounded-full bg-admin/10"><Briefcase className="h-5 w-5 text-admin" /></div><div><p className="font-medium">{member.name}</p><p className="text-sm text-muted-foreground">{member.designation}{member.department && ` - ${member.department}`}</p></div></div><div className="text-right"><p className="font-bold">₹{member.salary.toLocaleString()}</p><p className="text-xs text-muted-foreground">Monthly</p></div></div>)}</div>}</CardContent></Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
