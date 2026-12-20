import { Link } from "react-router";
import { Flame, Instagram, Twitter, Facebook, Youtube, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-card/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/30">
                <Flame size={20} className="fill-white/90 text-white" />
              </span>
              <span className="font-display text-[22px] font-bold tracking-tight">
                Crave<span className="text-gradient">Cart</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Restaurant-quality food, delivered hot to your door in under 30 minutes.
              Your cravings, our mission.
            </p>
            <div className="mt-5 flex gap-2.5">
              {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                  aria-label="Social link"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                { to: "/menu", label: "Full Menu" },
                { to: "/menu?featured=true", label: "Chef's Picks" },
                { to: "/menu?veg=true", label: "Vegetarian" },
                { to: "/favorites", label: "My Favorites" },
                { to: "/orders", label: "Track Orders" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Cravings
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                { to: "/menu?cat=burgers", label: "Burgers" },
                { to: "/menu?cat=pizza", label: "Pizza" },
                { to: "/menu?cat=sushi", label: "Sushi" },
                { to: "/menu?cat=desserts", label: "Desserts" },
                { to: "/menu?cat=drinks", label: "Drinks" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Get in touch
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-primary" />
                <span>88 Flavor Street, Foodie District, NY 10001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-primary" />
                <span>+1 (555) 010-CRAVE</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-primary" />
                <span>hello@cravecart.com</span>
              </li>
            </ul>
            <div className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-4">
              <p className="text-xs font-semibold text-primary">🔥 Use code WELCOME20</p>
              <p className="mt-1 text-xs text-muted-foreground">
                20% off your first order over $15
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 CraveCart. Made with 🔥 and fresh ingredients.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#" className="hover:text-primary">Careers</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
