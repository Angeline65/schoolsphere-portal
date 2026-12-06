import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { 
  GraduationCap, Calendar, Receipt, TrendingUp, TrendingDown, 
  CheckCircle, XCircle, Clock, Home, Bus, BookOpen, DollarSign,
  User, Mail, Key
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

interface StudentDetailModalProps {
  studentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface StudentDetails {
  id: string;
  name: string;
  roll_number: string;
  class: string;
  section: string | null;
  admission_date: string | null;
  parent_email: string | null;
  parent_password: string | null;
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
  fee_types: { name: string } | null;
}

const COLORS = ['hsl(var(--principal))', 'hsl(142, 76%, 36%)', 'hsl(47, 96%, 53%)', 'hsl(0, 84%, 60%)', 'hsl(221, 83%, 53%)'];

const StudentDetailModal = ({ studentId, open, onOpenChange }: StudentDetailModalProps) => {
  const [student, setStudent] = useState<StudentDetails | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (studentId && open) {
      fetchStudentDetails();
    }
  }, [studentId, open]);

  const fetchStudentDetails = async () => {
    if (!studentId) return;
    
    setLoading(true);
    const [studentRes, attendanceRes, marksRes, feesRes] = await Promise.all([
      supabase.from("students").select("*").eq("id", studentId).maybeSingle(),
      supabase.from("attendance").select("*").eq("student_id", studentId).order("date", { ascending: false }),
      supabase.from("marks").select("*").eq("student_id", studentId),
      supabase.from("fee_records").select("*, fee_types(name)").eq("student_id", studentId).order("due_date", { ascending: false }),
    ]);

    if (studentRes.data) setStudent(studentRes.data);
    if (attendanceRes.data) setAttendance(attendanceRes.data);
    if (marksRes.data) setMarks(marksRes.data);
    if (feesRes.data) setFees(feesRes.data as FeeRecord[]);
    setLoading(false);
  };

  const getAttendanceStats = () => {
    const present = attendance.filter(a => a.status === "present").length;
    const absent = attendance.filter(a => a.status === "absent").length;
    const late = attendance.filter(a => a.status === "late").length;
    return { present, absent, late, total: attendance.length };
  };

  const getFeesSummary = () => {
    const byType: { [key: string]: { paid: number; pending: number } } = {};
    
    fees.forEach(fee => {
      const typeName = fee.fee_types?.name || "Other";
      if (!byType[typeName]) {
        byType[typeName] = { paid: 0, pending: 0 };
      }
      if (fee.status === "paid") {
        byType[typeName].paid += Number(fee.amount);
      } else {
        byType[typeName].pending += Number(fee.amount);
      }
    });

    return byType;
  };

  const getSubjectAnalysis = () => {
    const subjectMap: { [key: string]: { obtained: number; total: number; count: number } } = {};
    
    marks.forEach(mark => {
      if (!subjectMap[mark.subject]) {
        subjectMap[mark.subject] = { obtained: 0, total: 0, count: 0 };
      }
      subjectMap[mark.subject].obtained += mark.marks_obtained;
      subjectMap[mark.subject].total += mark.total_marks;
      subjectMap[mark.subject].count += 1;
    });

    return Object.entries(subjectMap).map(([subject, data]) => ({
      subject,
      percentage: Math.round((data.obtained / data.total) * 100),
      average: Math.round(data.obtained / data.count),
      total: Math.round(data.total / data.count),
    }));
  };

  const getStrengthsAndWeaknesses = () => {
    const analysis = getSubjectAnalysis();
    const sorted = [...analysis].sort((a, b) => b.percentage - a.percentage);
    
    return {
      strengths: sorted.slice(0, 3).filter(s => s.percentage >= 60),
      weaknesses: sorted.slice(-3).filter(s => s.percentage < 60),
    };
  };

  const stats = getAttendanceStats();
  const attendancePercentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
  const feesSummary = getFeesSummary();
  const subjectAnalysis = getSubjectAnalysis();
  const { strengths, weaknesses } = getStrengthsAndWeaknesses();

  const attendanceChartData = [
    { name: "Present", value: stats.present, color: "hsl(142, 76%, 36%)" },
    { name: "Absent", value: stats.absent, color: "hsl(0, 84%, 60%)" },
    { name: "Late", value: stats.late, color: "hsl(47, 96%, 53%)" },
  ];

  const radarData = subjectAnalysis.map(s => ({
    subject: s.subject,
    score: s.percentage,
    fullMark: 100,
  }));

  const totalPaid = fees.filter(f => f.status === "paid").reduce((sum, f) => sum + Number(f.amount), 0);
  const totalPending = fees.filter(f => f.status !== "paid").reduce((sum, f) => sum + Number(f.amount), 0);

  const isHosteller = fees.some(f => f.fee_types?.name?.toLowerCase().includes("hostel"));
  const hasBusFee = fees.some(f => f.fee_types?.name?.toLowerCase().includes("bus"));

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2 rounded-lg gradient-principal">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <span className="text-xl">{student?.name || "Loading..."}</span>
              {student && (
                <p className="text-sm font-normal text-muted-foreground">
                  Class {student.class}{student.section && `-${student.section}`} | Roll No: {student.roll_number}
                </p>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-muted-foreground">Loading student details...</div>
          </div>
        ) : (
          <ScrollArea className="max-h-[calc(90vh-120px)]">
            <div className="space-y-6 pr-4">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-principal/10">
                        <TrendingUp className="h-4 w-4 text-principal" />
                      </div>
                      <div>
                        <p className="text-xl font-bold">{attendancePercentage}%</p>
                        <p className="text-xs text-muted-foreground">Attendance</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-green-100">
                        <DollarSign className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xl font-bold">₹{(totalPaid / 1000).toFixed(0)}K</p>
                        <p className="text-xs text-muted-foreground">Paid</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-yellow-100">
                        <Receipt className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-xl font-bold">₹{(totalPending / 1000).toFixed(0)}K</p>
                        <p className="text-xs text-muted-foreground">Pending</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2">
                      {isHosteller ? (
                        <div className="p-2 rounded-lg bg-blue-100">
                          <Home className="h-4 w-4 text-blue-600" />
                        </div>
                      ) : (
                        <div className="p-2 rounded-lg bg-purple-100">
                          <Bus className="h-4 w-4 text-purple-600" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold">{isHosteller ? "Hosteller" : "Day Scholar"}</p>
                        <p className="text-xs text-muted-foreground">{hasBusFee ? "Bus User" : "No Bus"}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Parent Credentials Card */}
              {student?.parent_email && (
                <Card className="border-principal/20 bg-principal/5">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Parent Login Credentials
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-background">
                        <Mail className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="font-mono text-sm">{student.parent_email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-background">
                        <Key className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Password</p>
                          <p className="font-mono text-sm">{student.parent_password || "Not set"}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tabs for detailed view */}
              <Tabs defaultValue="academics" className="space-y-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="academics" className="gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span className="hidden sm:inline">Academics</span>
                  </TabsTrigger>
                  <TabsTrigger value="fees" className="gap-2">
                    <Receipt className="h-4 w-4" />
                    <span className="hidden sm:inline">Fees</span>
                  </TabsTrigger>
                  <TabsTrigger value="attendance" className="gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="hidden sm:inline">Attendance</span>
                  </TabsTrigger>
                </TabsList>

                {/* Academics Tab */}
                <TabsContent value="academics" className="space-y-4">
                  <div className="grid lg:grid-cols-2 gap-4">
                    {/* Subject Performance Radar */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Subject Performance</CardTitle>
                        <CardDescription>Overall performance across subjects</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {radarData.length > 0 ? (
                          <ResponsiveContainer width="100%" height={250}>
                            <RadarChart data={radarData}>
                              <PolarGrid stroke="hsl(var(--border))" />
                              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                              <Radar
                                name="Score"
                                dataKey="score"
                                stroke="hsl(var(--principal))"
                                fill="hsl(var(--principal))"
                                fillOpacity={0.3}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        ) : (
                          <p className="text-center text-muted-foreground py-8">No marks data available</p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Subject-wise Bar Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Subject-wise Marks</CardTitle>
                        <CardDescription>Average percentage per subject</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {subjectAnalysis.length > 0 ? (
                          <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={subjectAnalysis}>
                              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                              <XAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                              <Tooltip 
                                contentStyle={{ 
                                  backgroundColor: "hsl(var(--background))", 
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: "8px"
                                }} 
                              />
                              <Bar dataKey="percentage" fill="hsl(var(--principal))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <p className="text-center text-muted-foreground py-8">No marks data available</p>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Strengths & Weaknesses */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20 dark:border-green-900">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2 text-green-700 dark:text-green-400">
                          <TrendingUp className="h-4 w-4" />
                          Strengths
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {strengths.length > 0 ? (
                          <div className="space-y-2">
                            {strengths.map(s => (
                              <div key={s.subject} className="flex items-center justify-between p-2 rounded-lg bg-green-100/50 dark:bg-green-900/30">
                                <span className="font-medium text-sm">{s.subject}</span>
                                <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                                  {s.percentage}%
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No strong subjects identified yet</p>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/20 dark:border-red-900">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2 text-red-700 dark:text-red-400">
                          <TrendingDown className="h-4 w-4" />
                          Needs Improvement
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {weaknesses.length > 0 ? (
                          <div className="space-y-2">
                            {weaknesses.map(s => (
                              <div key={s.subject} className="flex items-center justify-between p-2 rounded-lg bg-red-100/50 dark:bg-red-900/30">
                                <span className="font-medium text-sm">{s.subject}</span>
                                <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300">
                                  {s.percentage}%
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">All subjects performing well!</p>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* All Marks List */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Detailed Marks</CardTitle>
                      <CardDescription>All exam records</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {marks.length > 0 ? (
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {marks.map(mark => (
                            <div key={mark.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                              <div>
                                <p className="font-medium text-sm">{mark.subject}</p>
                                <p className="text-xs text-muted-foreground">{mark.exam_type}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">{mark.marks_obtained}/{mark.total_marks}</p>
                                <p className="text-xs text-muted-foreground">
                                  {Math.round((mark.marks_obtained / mark.total_marks) * 100)}%
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center text-muted-foreground py-8">No marks recorded</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Fees Tab */}
                <TabsContent value="fees" className="space-y-4">
                  <div className="grid lg:grid-cols-2 gap-4">
                    {/* Fee Distribution */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Fee Distribution</CardTitle>
                        <CardDescription>Breakdown by fee type</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {Object.keys(feesSummary).length > 0 ? (
                          <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                              <Pie
                                data={Object.entries(feesSummary).map(([name, data], idx) => ({
                                  name,
                                  value: data.paid + data.pending,
                                  color: COLORS[idx % COLORS.length],
                                }))}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={2}
                                dataKey="value"
                              >
                                {Object.keys(feesSummary).map((_, idx) => (
                                  <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip 
                                formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Amount']}
                                contentStyle={{ 
                                  backgroundColor: "hsl(var(--background))", 
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: "8px"
                                }}
                              />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <p className="text-center text-muted-foreground py-8">No fee records</p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Fee Summary */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Fee Summary by Type</CardTitle>
                        <CardDescription>Paid vs Pending breakdown</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {Object.entries(feesSummary).map(([type, data]) => (
                            <div key={type} className="p-3 rounded-lg bg-secondary/50">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-sm">{type}</span>
                                <span className="text-sm text-muted-foreground">
                                  ₹{(data.paid + data.pending).toLocaleString()}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <Badge variant="outline" className="bg-green-100 text-green-700 text-xs">
                                  Paid: ₹{data.paid.toLocaleString()}
                                </Badge>
                                {data.pending > 0 && (
                                  <Badge variant="outline" className="bg-yellow-100 text-yellow-700 text-xs">
                                    Pending: ₹{data.pending.toLocaleString()}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                          {Object.keys(feesSummary).length === 0 && (
                            <p className="text-center text-muted-foreground py-4">No fee records</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* All Fee Records */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">All Fee Records</CardTitle>
                      <CardDescription>Complete fee history</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {fees.length > 0 ? (
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {fees.map(fee => (
                            <div key={fee.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                              <div>
                                <p className="font-medium text-sm">{fee.fee_types?.name || "Fee"}</p>
                                <p className="text-xs text-muted-foreground">
                                  Due: {new Date(fee.due_date).toLocaleDateString()}
                                  {fee.paid_date && ` | Paid: ${new Date(fee.paid_date).toLocaleDateString()}`}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">₹{Number(fee.amount).toLocaleString()}</p>
                                <Badge variant={fee.status === "paid" ? "default" : "secondary"} className={
                                  fee.status === "paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                                }>
                                  {fee.status}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center text-muted-foreground py-8">No fee records</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Attendance Tab */}
                <TabsContent value="attendance" className="space-y-4">
                  <div className="grid lg:grid-cols-2 gap-4">
                    {/* Attendance Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Attendance Overview</CardTitle>
                        <CardDescription>Present, Absent & Late distribution</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {stats.total > 0 ? (
                          <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                              <Pie
                                data={attendanceChartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={2}
                                dataKey="value"
                              >
                                {attendanceChartData.map((entry, idx) => (
                                  <Cell key={`cell-${idx}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{ 
                                  backgroundColor: "hsl(var(--background))", 
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: "8px"
                                }}
                              />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <p className="text-center text-muted-foreground py-8">No attendance records</p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Attendance Stats */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Attendance Statistics</CardTitle>
                        <CardDescription>Detailed breakdown</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/30">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              <span className="font-medium">Present</span>
                            </div>
                            <span className="text-lg font-bold text-green-700">{stats.present} days</span>
                          </div>
                          <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/30">
                            <div className="flex items-center gap-2">
                              <XCircle className="h-5 w-5 text-red-600" />
                              <span className="font-medium">Absent</span>
                            </div>
                            <span className="text-lg font-bold text-red-700">{stats.absent} days</span>
                          </div>
                          <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950/30">
                            <div className="flex items-center gap-2">
                              <Clock className="h-5 w-5 text-yellow-600" />
                              <span className="font-medium">Late</span>
                            </div>
                            <span className="text-lg font-bold text-yellow-700">{stats.late} days</span>
                          </div>
                          <div className="flex items-center justify-between p-3 rounded-lg bg-principal/10">
                            <span className="font-bold">Attendance Rate</span>
                            <span className="text-xl font-bold text-principal">{attendancePercentage}%</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Attendance */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Recent Attendance</CardTitle>
                      <CardDescription>Last 20 attendance records</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {attendance.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-48 overflow-y-auto">
                          {attendance.slice(0, 20).map(record => (
                            <div 
                              key={record.id} 
                              className={`p-2 rounded-lg text-center text-sm ${
                                record.status === "present" 
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                                  : record.status === "absent"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                              }`}
                            >
                              <p className="font-medium">{new Date(record.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                              <p className="text-xs capitalize">{record.status}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center text-muted-foreground py-8">No attendance records</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default StudentDetailModal;
