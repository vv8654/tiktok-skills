import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Briefcase, Play, Shield, TrendingUp, Users, ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function LandingPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  if (user) {
    if (user.role === "student") navigate("/student/dashboard");
    else navigate("/recruiter/feed");
    return null;
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-landing">
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Play className="w-4 h-4 text-primary-foreground fill-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight">TikTok Skills</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" data-testid="link-login">Log in</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" data-testid="link-register">Sign up</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="py-20 md:py-32 px-4">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
              <Badge variant="secondary" className="mb-6 no-default-active-elevate">
                Proof-of-work for the next generation
              </Badge>
            </motion.div>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6"
            >
              Show your skills.{" "}
              <span className="text-primary">Land the internship.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Post short skill videos that prove what you can do. Recruiters discover and save
              top talent based on real demonstrations, not just resumes.
            </motion.p>
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Link href="/register?role=student">
                <Button size="lg" className="gap-2 text-base" data-testid="button-student-cta">
                  <GraduationCap className="w-5 h-5" />
                  I'm a Student
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/register?role=recruiter">
                <Button size="lg" variant="outline" className="gap-2 text-base" data-testid="button-recruiter-cta">
                  <Briefcase className="w-5 h-5" />
                  I'm a Recruiter
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        <section className="py-20 px-4 bg-card border-y">
          <div className="max-w-5xl mx-auto">
            <motion.div
              className="text-center mb-14"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold tracking-tight mb-3">How it works</h2>
              <p className="text-muted-foreground text-lg">Three simple steps to showcase your talent</p>
            </motion.div>
            <motion.div
              className="grid md:grid-cols-3 gap-8"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {[
                {
                  icon: Play,
                  title: "Record a skill video",
                  desc: "Create a short demo or walkthrough showing your skills in action. Paste the video URL and add context.",
                },
                {
                  icon: Shield,
                  title: "Earn proof badges",
                  desc: "Mark your videos as real demos to stand out. Add evidence links to back up your work.",
                },
                {
                  icon: TrendingUp,
                  title: "Get discovered",
                  desc: "Recruiters browse, filter, and save top talent. Your skills profile becomes your living portfolio.",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  transition={{ duration: 0.5 }}
                  className="text-center p-6"
                >
                  <div className="w-14 h-14 rounded-md bg-primary/10 flex items-center justify-center mx-auto mb-5">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div
              className="text-center mb-14"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold tracking-tight mb-3">Built for both sides</h2>
              <p className="text-muted-foreground text-lg">Whether you're showcasing talent or discovering it</p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-6">
              <motion.div
                className="border rounded-md p-8"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-xl">For Students</h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Post skill videos with proof badges",
                    "Build a shareable skills profile",
                    "Tag videos by category and skills",
                    "Track who's viewing your content",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                className="border rounded-md p-8"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-xl">For Recruiters</h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Filter by skill category and tags",
                    "Save top candidates for later",
                    "View detailed student profiles",
                    "Track engagement analytics",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-20 px-4 bg-primary text-primary-foreground">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Ready to stand out?</h2>
            <p className="text-primary-foreground/80 text-lg mb-8">
              Join students and recruiters building the future of hiring.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register?role=student">
                <Button size="lg" variant="secondary" className="gap-2 text-base" data-testid="button-student-bottom">
                  <GraduationCap className="w-5 h-5" />
                  Get started as Student
                </Button>
              </Link>
              <Link href="/register?role=recruiter">
                <Button size="lg" variant="outline" className="gap-2 text-base border-primary-foreground/30 text-primary-foreground" data-testid="button-recruiter-bottom">
                  <Briefcase className="w-5 h-5" />
                  Get started as Recruiter
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <Play className="w-3 h-3 text-primary-foreground fill-primary-foreground" />
            </div>
            <span className="font-semibold text-sm">TikTok Skills</span>
          </div>
          <p className="text-muted-foreground text-sm">Skills speak louder than resumes.</p>
        </div>
      </footer>
    </div>
  );
}
