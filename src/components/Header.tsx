import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import logo from "@/assets/logo.png";

const Header = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/60">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <img src={logo} alt="MargDarshak" className="w-9 h-9 transition-transform group-hover:scale-110" />
          <div className="leading-tight">
            <div className="font-heading font-extrabold text-lg text-secondary">Marg<span className="text-primary">Darshak</span></div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Find Your Path</div>
          </div>
        </Link>
        <nav className="flex items-center gap-1">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/explore")}>Explore</Button>
              <Button variant="ghost" size="sm" onClick={() => navigate("/mentor")}>Mentor</Button>
              <Button variant="ghost" size="sm" onClick={() => signOut().then(() => navigate("/"))}>
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button variant="hero" size="sm" onClick={() => navigate("/auth")}>Sign In</Button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
