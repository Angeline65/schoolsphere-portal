import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const ParentLoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  const navigate = useNavigate();
  const { toast } = useToast();

  const validateForm = () => {
    try {
      loginSchema.parse({ email, password });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: { [key: string]: string } = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const linkStudentToParent = async (userId: string, studentId: string) => {
    // Get the parent's profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (profile) {
      // Update the student to link to this parent's profile
      await supabase
        .from("students")
        .update({ parent_id: profile.id })
        .eq("id", studentId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);

    try {
      // First, verify credentials against the students table
      const { data: students, error: queryError } = await supabase
        .from("students")
        .select("id, name, parent_email, parent_password")
        .eq("parent_email", email.trim().toLowerCase())
        .limit(1);

      if (queryError) {
        toast({
          title: "Error",
          description: "Unable to verify credentials. Please try again.",
          variant: "destructive",
        });
        return;
      }

      if (!students || students.length === 0) {
        toast({
          title: "Login Failed",
          description: "No account found with this email. Please contact the school administration.",
          variant: "destructive",
        });
        return;
      }

      const student = students[0];

      // Verify password matches
      if (student.parent_password !== password) {
        toast({
          title: "Login Failed",
          description: "Invalid password. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Try to sign in with Supabase auth
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError) {
        // If user doesn't exist in auth, create them
        if (signInError.message.includes("Invalid login credentials")) {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: email.trim().toLowerCase(),
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/parent/dashboard`,
              data: {
                full_name: `Parent of ${student.name}`,
                role: "parent",
              },
            },
          });

          if (signUpError) {
            toast({
              title: "Error",
              description: "Failed to create your account. Please contact support.",
              variant: "destructive",
            });
            return;
          }

          // Wait a moment for profile to be created by trigger, then link student
          if (signUpData.user) {
            await linkStudentToParent(signUpData.user.id, student.id);
          }

          toast({
            title: "Welcome!",
            description: "Your account has been set up successfully.",
          });
          navigate("/parent/dashboard");
          return;
        }

        toast({
          title: "Error",
          description: signInError.message,
          variant: "destructive",
        });
        return;
      }

      // Link student to parent if not already linked
      if (signInData.user) {
        await linkStudentToParent(signInData.user.id, student.id);
      }

      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
      navigate("/parent/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium">
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email provided by school"
            className="h-12"
            disabled={isLoading}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password provided by school"
              className="h-12 pr-12"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold gradient-parent hover:opacity-90 transition-opacity"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
        <p className="text-sm text-muted-foreground text-center">
          <span className="font-medium">Note:</span> Use the login credentials provided by your school's principal.
          If you don't have credentials, please contact the school administration.
        </p>
      </div>
    </div>
  );
};
