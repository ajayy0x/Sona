import { Link } from "@tanstack/react-router";
import { LifeBuoy } from "lucide-react";
import { Logo } from "./Logo";
import { useSona } from "@/lib/sona-store";
import { toast } from "sonner";

export function SiteFooter() {
  const { openCrisis } = useSona();
  const linkCls = "text-sm text-navy-muted transition-colors hover:text-navy-foreground";
  return (
    <footer className="bg-navy-gradient text-navy-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="space-y-4">
          <Logo onDark className="h-14" />
          <p className="max-w-xs text-sm text-navy-muted">Mental Wellness for Students. Confidential, professional support from licensed therapists — in minutes.</p>
        </div>
        <FooterCol title="Product">
          <Link to="/" hash="how-it-works" className={linkCls}>How it works</Link>
          <Link to="/" hash="students" className={linkCls}>For Students</Link>
          <Link to="/" hash="therapists" className={linkCls}>For Therapists</Link>
          <Link to="/" hash="pricing" className={linkCls}>Pricing</Link>
        </FooterCol>
        <FooterCol title="Support">
          <Link to="/" hash="faq" className={linkCls}>FAQ</Link>
          <button className={`${linkCls} text-left`} onClick={() => toast.success("Support request opened", { description: "Ticket SUP-2041 — we reply within 24 hours." })}>Contact Support</button>
          <button className={`${linkCls} text-left`} onClick={() => toast.success("Bug report sent", { description: "Thanks — our engineers have been notified." })}>Report a Bug</button>
          <Link to="/" hash="faq" className={linkCls}>Help and Support</Link>
        </FooterCol>
        <FooterCol title="Legal">
          <Link to="/" hash="safety" className={linkCls}>Terms</Link>
          <Link to="/" hash="safety" className={linkCls}>Privacy Policy</Link>
          <Link to="/" hash="about" className={linkCls}>About SONA</Link>
        </FooterCol>
        <FooterCol title="Crisis">
          <Link to="/" hash="safety" className={linkCls}>Crisis Resources</Link>
          <button className={`${linkCls} text-left`} onClick={openCrisis}>Emergency Help</button>
        </FooterCol>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-sm text-navy-muted sm:flex-row">
          <span>© 2026 SONA. All rights reserved.</span>
          <button onClick={openCrisis} className="inline-flex items-center gap-2 font-semibold text-navy-foreground hover:underline">
            <LifeBuoy className="size-4" /> Need emergency help?
          </button>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-4 text-sm font-semibold">{title}</p>
      <div className="flex flex-col gap-2.5">{children}</div>
    </div>
  );
}
