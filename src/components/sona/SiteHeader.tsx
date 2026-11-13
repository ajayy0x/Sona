import { Link, useNavigate } from "@tanstack/react-router";
import { LifeBuoy, LogOut, Menu, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Logo } from "./Logo";
import { A11yMenu } from "./A11yMenu";
import { useSona } from "@/lib/sona-store";
import { toast } from "sonner";

export const NAV = [
  { label: "Home", hash: "top" },
  { label: "How it works", hash: "how-it-works" },
  { label: "For Students", hash: "students" },
  { label: "For Therapists", hash: "therapists" },
  { label: "About", hash: "about" },
  { label: "FAQ", hash: "faq" },
] as const;

export function SiteHeader() {
  const { openAuth, openCrisis, user, setUser } = useSona();
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-destructive text-destructive-foreground">
        <div className="container-page flex h-9 items-center justify-between gap-3 text-xs sm:text-sm">
          <span className="hidden truncate sm:inline">SONA is not a crisis service. If you are in danger, contact your local emergency line.</span>
          <span className="truncate sm:hidden">Not a crisis service</span>
          <button onClick={openCrisis} className="inline-flex shrink-0 items-center gap-1.5 font-semibold underline-offset-4 hover:underline">
            <LifeBuoy className="size-4" /> Need emergency help?
          </button>
        </div>
      </div>
      <div className="border-b bg-card/90 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
          <Link to="/" hash="top" className="h-10 shrink-0 md:h-11" aria-label="SONA home">
            <Logo className="h-full" />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.hash}
                to="/"
                hash={n.hash}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand-dark"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <A11yMenu />
            {user ? (
              <>
                <Button variant="outline" size="sm" className="hidden sm:inline-flex" onClick={() => navigate({ to: user.role === "therapist" ? "/" : "/dashboard", hash: user.role === "therapist" ? "therapists" : undefined })}>
                  <LayoutDashboard /> {user.alias}
                </Button>
                <Button variant="ghost" size="icon" aria-label="Log out" onClick={() => setConfirmLogout(true)}>
                  <LogOut />
                </Button>
              </>
            ) : (
              <>
                <Button variant="brandOutline" size="sm" className="hidden sm:inline-flex" onClick={() => openAuth("login")}>
                  Log in
                </Button>
                <Button variant="cta" size="sm" onClick={() => openAuth("signup")}>
                  Sign up
                </Button>
              </>
            )}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetHeader>
                  <SheetTitle className="h-10">
                    <Logo className="h-full" />
                  </SheetTitle>
                </SheetHeader>
                <nav aria-label="Mobile" className="mt-4 flex flex-col gap-1 px-4">
                  {NAV.map((n) => (
                    <Link key={n.hash} to="/" hash={n.hash} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-brand-soft hover:text-brand-dark">
                      {n.label}
                    </Link>
                  ))}
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-brand-soft">
                    Student dashboard
                  </Link>
                  <Link to="/admin" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-brand-soft">
                    <ShieldCheck className="mr-2 inline size-4" />
                    Admin preview
                  </Link>
                  <div className="mt-4 grid gap-2">
                    {!user && (
                      <Button variant="brandOutline" onClick={() => { setOpen(false); openAuth("login"); }}>
                        Log in
                      </Button>
                    )}
                    <Button variant="destructive" onClick={() => { setOpen(false); openCrisis(); }}>
                      <LifeBuoy /> Need emergency help?
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log out of SONA?</AlertDialogTitle>
            <AlertDialogDescription>You'll need your university email and password to log back in. Any upcoming bookings stay saved.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay logged in</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setUser(null);
                toast.success("You've been logged out safely.");
                navigate({ to: "/" });
              }}
            >
              Log out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
