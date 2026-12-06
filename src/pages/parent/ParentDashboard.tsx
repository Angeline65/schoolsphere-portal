import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, LogOut, GraduationCap, Calendar, Receipt, 
  BookOpen, TrendingUp, CheckCircle, XCircle, Clock 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Student {
  id: string;
  name: string;
  roll_number: string;
  class: string;
  section: string | null;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
}

interface MarkRecord {
  id: string;
  subject: string;
  exam_type: string;
  marks_obtained: number;
  total_marks: number;
}

interface FeeRecord {
  id: string;
  amount: number;
  due_date: string;
  paid_date: string | null;
  status: string;
  receipt_number: string | null;
  fee_types: { name: string } | null;
}

const ParentDashboard = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/parent/auth");
        return;
      }
      
      // Get user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, id, email")
        .eq("user_id", session.user.id)
        .maybeSingle();
      
      if (profile) {
        setUserName(profile.full_name);
        
        // Get the user's email (from profile or session)
        const userEmail = profile.email || session.user.email;
        
        // Fetch students by parent_email matching the logged-in user's email
        // This works because parents log in with the parent_email from students table
        if (userEmail) {
          const { data: studentsData } = await supabase
            .from("students")
            .select("*")
            .eq("parent_email", userEmail.toLowerCase());
          
          if (studentsData && studentsData.length > 0) {
            setStudents(studentsData);
            setSelectedStudent(studentsData[0]);
          }
        }
      }
      
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/parent/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentData(selectedStudent.id);
    }
  }, [selectedStudent]);

  const fetchStudentData = async (studentId: string) => {
    const [attendanceRes, marksRes, feesRes] = await Promise.all([
      supabase.from("attendance").select("*").eq("student_id", studentId).order("date", { ascending: false }),
      supabase.from("marks").select("*").eq("student_id", studentId),
      supabase.from("fee_records").select("*, fee_types(name)").eq("student_id", studentId).order("due_date", { ascending: false }),
    ]);

    if (attendanceRes.data) setAttendance(attendanceRes.data);
    if (marksRes.data) setMarks(marksRes.data);
    if (feesRes.data) setFees(feesRes.data as FeeRecord[]);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({ title: "Logged out successfully" });
    navigate("/parent/auth");
  };

  const getAttendanceStats = () => {
    const present = attendance.filter(a => a.status === "present").length;
    const absent = attendance.filter(a => a.status === "absent").length;
    const late = attendance.filter(a => a.status === "late").length;
    return { present, absent, late, total: attendance.length };
  };

  const stats = getAttendanceStats();
  const attendancePercentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg gradient-parent">
              <Users className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Parent Portal</h1>
              <p className="text-sm text-muted-foreground">Welcome, {userName}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {students.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Students Linked</h2>
              <p className="text-muted-foreground">
                No students are currently linked to your account. Please contact the school administration.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Student Selector */}
            {students.length > 1 && (
              <div className="mb-6">
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Select Student</label>
                <div className="flex gap-2 flex-wrap">
                  {students.map((student) => (
                    <Button
                      key={student.id}
                      variant={selectedStudent?.id === student.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedStudent(student)}
                      className={selectedStudent?.id === student.id ? "gradient-parent" : ""}
                    >
                      {student.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Student Info Card */}
            {selectedStudent && (
              <Card className="mb-6">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full gradient-parent">
                      <GraduationCap className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div>
                      <CardTitle>{selectedStudent.name}</CardTitle>
                      <CardDescription>
                        Class {selectedStudent.class}{selectedStudent.section && ` - Section ${selectedStudent.section}`} | Roll No: {selectedStudent.roll_number}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-parent/10">
                      <TrendingUp className="h-5 w-5 text-parent" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{attendancePercentage}%</p>
                      <p className="text-xs text-muted-foreground">Attendance</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-100">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.present}</p>
                      <p className="text-xs text-muted-foreground">Days Present</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-red-100">
                      <XCircle className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.absent}</p>
                      <p className="text-xs text-muted-foreground">Days Absent</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-100">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.late}</p>
                      <p className="text-xs text-muted-foreground">Days Late</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="marks" className="space-y-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="marks" className="gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">Marks</span>
                </TabsTrigger>
                <TabsTrigger value="attendance" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className="hidden sm:inline">Attendance</span>
                </TabsTrigger>
                <TabsTrigger value="fees" className="gap-2">
                  <Receipt className="h-4 w-4" />
                  <span className="hidden sm:inline">Fees</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="marks">
                <Card>
                  <CardHeader>
                    <CardTitle>Academic Performance</CardTitle>
                    <CardDescription>View marks from all exams</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {marks.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No marks recorded yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {marks.map((mark) => (
                          <div key={mark.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                            <div>
                              <p className="font-medium">{mark.subject}</p>
                              <p className="text-sm text-muted-foreground">{mark.exam_type}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold">
                                {mark.marks_obtained}/{mark.total_marks}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {Math.round((mark.marks_obtained / mark.total_marks) * 100)}%
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="attendance">
                <Card>
                  <CardHeader>
                    <CardTitle>Attendance Record</CardTitle>
                    <CardDescription>Daily attendance history</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {attendance.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No attendance records yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {attendance.slice(0, 20).map((record) => (
                          <div key={record.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                            <span className="font-medium">
                              {new Date(record.date).toLocaleDateString("en-US", {
                                weekday: "short",
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              record.status === "present" 
                                ? "bg-green-100 text-green-700" 
                                : record.status === "absent"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}>
                              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="fees">
                <Card>
                  <CardHeader>
                    <CardTitle>Fee Records</CardTitle>
                    <CardDescription>View and download fee receipts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {fees.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No fee records yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {fees.map((fee) => (
                          <div key={fee.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                            <div>
                              <p className="font-medium">{fee.fee_types?.name || "Fee"}</p>
                              <p className="text-sm text-muted-foreground">
                                Due: {new Date(fee.due_date).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold">₹{fee.amount.toLocaleString()}</p>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                fee.status === "paid" 
                                  ? "bg-green-100 text-green-700" 
                                  : fee.status === "overdue"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}>
                                {fee.status.charAt(0).toUpperCase() + fee.status.slice(1)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
};

export default ParentDashboard;
