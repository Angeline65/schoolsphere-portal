import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, LogOut, DollarSign, Users, GraduationCap, 
  TrendingUp, Receipt, Briefcase, CheckCircle, AlertCircle,
  BarChart3, PieChart, Calendar, Eye, Mail, Key
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import SearchBar from "@/components/SearchBar";
import StudentDetailModal from "@/components/StudentDetailModal";
import { motion } from "framer-motion";

interface DashboardStats {
  totalStudents: number;
  totalStaff: number;
  totalFeeCollected: number;
  pendingFees: number;
  totalSalaryExpense: number;
  attendanceRate: number;
}

interface FeeRecord {
  id: string;
  amount: number;
  status: string;
  due_date: string;
  students: { name: string; class: string } | null;
  fee_types: { name: string } | null;
}

interface Student {
  id: string;
  name: string;
  roll_number: string;
  class: string;
  section: string | null;
  parent_email: string | null;
  parent_password: string | null;
}

interface Staff {
  id: string;
  name: string;
  designation: string;
  department: string | null;
  salary: number;
}

const PrincipalDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalStaff: 0,
    totalFeeCollected: 0,
    pendingFees: 0,
    totalSalaryExpense: 0,
    attendanceRate: 0,
  });
  const [recentFees, setRecentFees] = useState<FeeRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  
  // Search states
  const [studentSearch, setStudentSearch] = useState("");
  const [staffSearch, setStaffSearch] = useState("");
  
  // Student detail modal
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/principal/auth");
        return;
      }
      
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", session.user.id)
        .maybeSingle();
      
      if (profile) {
        setUserName(profile.full_name);
      }
      
      await fetchDashboardData();
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/principal/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchDashboardData = async () => {
    const [studentsRes, staffRes, feeRecordsRes, attendanceRes] = await Promise.all([
      supabase.from("students").select("*"),
      supabase.from("staff").select("*"),
      supabase.from("fee_records").select("*, students(name, class), fee_types(name)").order("created_at", { ascending: false }),
      supabase.from("attendance").select("status"),
    ]);

    const studentsData = studentsRes.data || [];
    const staffData = staffRes.data || [];
    const feeRecordsData = feeRecordsRes.data || [];
    const attendanceData = attendanceRes.data || [];

    setStudents(studentsData);
    setStaff(staffData);
    setRecentFees(feeRecordsData as FeeRecord[]);

    const totalFeeCollected = feeRecordsData
      .filter((f: any) => f.status === "paid")
      .reduce((sum: number, f: any) => sum + Number(f.amount), 0);

    const pendingFees = feeRecordsData
      .filter((f: any) => f.status === "pending")
      .reduce((sum: number, f: any) => sum + Number(f.amount), 0);

    const totalSalaryExpense = staffData.reduce((sum: number, s: any) => sum + Number(s.salary), 0);

    const presentCount = attendanceData.filter((a: any) => a.status === "present").length;
    const attendanceRate = attendanceData.length > 0 
      ? Math.round((presentCount / attendanceData.length) * 100) 
      : 0;

    setStats({
      totalStudents: studentsData.length,
      totalStaff: staffData.length,
      totalFeeCollected,
      pendingFees,
      totalSalaryExpense,
      attendanceRate,
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({ title: "Logged out successfully" });
    navigate("/principal/auth");
  };

  const openStudentDetail = (studentId: string) => {
    setSelectedStudentId(studentId);
    setIsModalOpen(true);
  };

  // Filter students and staff based on search
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.class.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredStaff = staff.filter(s =>
    s.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
    s.designation.toLowerCase().includes(staffSearch.toLowerCase()) ||
    (s.department?.toLowerCase().includes(staffSearch.toLowerCase()))
  );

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
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              className="p-2 rounded-lg gradient-principal"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Shield className="h-5 w-5 text-primary-foreground" />
            </motion.div>
            <div>
              <h1 className="font-semibold text-foreground">Principal Portal</h1>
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
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <motion.div 
            className="col-span-2 lg:col-span-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl gradient-principal">
                    <GraduationCap className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{stats.totalStudents}</p>
                    <p className="text-sm text-muted-foreground">Total Students</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-principal/10">
                    <Users className="h-5 w-5 text-principal" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.totalStaff}</p>
                    <p className="text-xs text-muted-foreground">Staff Members</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-principal/10">
                    <TrendingUp className="h-5 w-5 text-principal" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.attendanceRate}%</p>
                    <p className="text-xs text-muted-foreground">Attendance Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">₹{(stats.totalFeeCollected / 1000).toFixed(0)}K</p>
                    <p className="text-xs text-muted-foreground">Fee Collected</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">₹{(stats.pendingFees / 1000).toFixed(0)}K</p>
                    <p className="text-xs text-muted-foreground">Pending Fees</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Briefcase className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">₹{(stats.totalSalaryExpense / 1000).toFixed(0)}K</p>
                    <p className="text-xs text-muted-foreground">Monthly Salaries</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="students" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-2">
              <GraduationCap className="h-4 w-4" />
              <span className="hidden sm:inline">Students</span>
            </TabsTrigger>
            <TabsTrigger value="fees" className="gap-2">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Fees</span>
            </TabsTrigger>
            <TabsTrigger value="staff" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Staff</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid lg:grid-cols-2 gap-4">
              {/* Financial Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-principal" />
                    Financial Summary
                  </CardTitle>
                  <CardDescription>Monthly financial overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                      <span className="text-sm font-medium text-green-800 dark:text-green-300">Total Revenue (Fees)</span>
                      <span className="text-lg font-bold text-green-700 dark:text-green-400">₹{stats.totalFeeCollected.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                      <span className="text-sm font-medium text-red-800 dark:text-red-300">Total Expense (Salaries)</span>
                      <span className="text-lg font-bold text-red-700 dark:text-red-400">₹{stats.totalSalaryExpense.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                      <span className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Pending Collection</span>
                      <span className="text-lg font-bold text-yellow-700 dark:text-yellow-400">₹{stats.pendingFees.toLocaleString()}</span>
                    </div>
                    <hr className="border-border" />
                    <div className="flex justify-between items-center p-3 rounded-lg bg-principal/10">
                      <span className="text-sm font-bold">Net Balance</span>
                      <span className="text-xl font-bold text-principal">
                        ₹{(stats.totalFeeCollected - stats.totalSalaryExpense).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-principal" />
                    Recent Fee Activity
                  </CardTitle>
                  <CardDescription>Latest fee transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentFees.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No fee records yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {recentFees.slice(0, 5).map((fee) => (
                        <div key={fee.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                          <div>
                            <p className="font-medium text-sm">{fee.students?.name || "Unknown"}</p>
                            <p className="text-xs text-muted-foreground">{fee.fee_types?.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-sm">₹{Number(fee.amount).toLocaleString()}</p>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${
                              fee.status === "paid" 
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                                : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                            }`}>
                              {fee.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle>All Students</CardTitle>
                    <CardDescription>Click on a student to view complete details</CardDescription>
                  </div>
                  <SearchBar 
                    value={studentSearch}
                    onChange={setStudentSearch}
                    placeholder="Search students by name, roll no, class..."
                    className="w-full sm:w-80"
                  />
                </div>
              </CardHeader>
              <CardContent>
                {filteredStudents.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    {studentSearch ? "No students found matching your search." : "No students registered."}
                  </p>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredStudents.map((student, idx) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.02 }}
                        className="group cursor-pointer"
                        onClick={() => openStudentDetail(student.id)}
                      >
                        <div className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors border border-transparent hover:border-principal/30">
                          <div className="p-2 rounded-full bg-principal/10 group-hover:bg-principal/20 transition-colors">
                            <GraduationCap className="h-5 w-5 text-principal" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{student.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Class {student.class}{student.section && `-${student.section}`} | {student.roll_number}
                            </p>
                            {student.parent_email && (
                              <div className="flex items-center gap-1 mt-1">
                                <Mail className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground truncate">{student.parent_email}</span>
                              </div>
                            )}
                          </div>
                          <Eye className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fees Tab */}
          <TabsContent value="fees">
            <Card>
              <CardHeader>
                <CardTitle>Fee Records</CardTitle>
                <CardDescription>All fee transactions</CardDescription>
              </CardHeader>
              <CardContent>
                {recentFees.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No fee records yet.</p>
                ) : (
                  <div className="space-y-3">
                    {recentFees.map((fee) => (
                      <div key={fee.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                        <div>
                          <p className="font-medium">{fee.students?.name || "Unknown"}</p>
                          <p className="text-sm text-muted-foreground">
                            {fee.fee_types?.name} | Class {fee.students?.class} | Due: {new Date(fee.due_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">₹{Number(fee.amount).toLocaleString()}</p>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            fee.status === "paid" 
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                              : fee.status === "overdue"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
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

          {/* Staff Tab */}
          <TabsContent value="staff">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle>Staff Directory</CardTitle>
                    <CardDescription>All staff members and salaries</CardDescription>
                  </div>
                  <SearchBar 
                    value={staffSearch}
                    onChange={setStaffSearch}
                    placeholder="Search staff by name, designation..."
                    className="w-full sm:w-80"
                  />
                </div>
              </CardHeader>
              <CardContent>
                {filteredStaff.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    {staffSearch ? "No staff found matching your search." : "No staff members registered."}
                  </p>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredStaff.map((member, idx) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.02 }}
                        className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                      >
                        <div className="p-2 rounded-full bg-principal/10">
                          <Briefcase className="h-5 w-5 text-principal" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-muted-foreground">{member.designation}</p>
                          {member.department && (
                            <p className="text-xs text-muted-foreground">{member.department}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-principal">₹{member.salary.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">per month</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Student Detail Modal */}
      <StudentDetailModal 
        studentId={selectedStudentId}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </div>
  );
};

export default PrincipalDashboard;
