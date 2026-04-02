import { Link } from "@tanstack/react-router";
import { SiFacebook, SiInstagram, SiX, SiYoutube } from "react-icons/si";

export default function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="bg-navy text-white mt-12">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="mb-3">
              <div className="font-display font-bold text-xl text-white">
                POWER NEWS
              </div>
              <div className="font-display font-bold text-base text-news-red tracking-widest">
                24 BHARAT
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              भारत की ताज़ा खबरें, हर पल, हर जगह। Bringing you the latest news from
              across India and the world.
            </p>
            <div className="flex gap-3 mt-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <SiFacebook className="h-5 w-5" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="X (Twitter)"
              >
                <SiX className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <SiInstagram className="h-5 w-5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors"
                aria-label="YouTube"
              >
                <SiYoutube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-3 uppercase text-xs tracking-wider">
              Categories
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                "Politics",
                "Sports",
                "Entertainment",
                "Business",
                "Technology",
                "Health",
                "World",
              ].map((c) => (
                <li key={c}>
                  <Link
                    to="/"
                    className="hover:text-news-red transition-colors"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Affiliate */}
          <div>
            <h4 className="font-semibold text-white mb-3 uppercase text-xs tracking-wider">
              For Partners
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <Link
                  to="/login"
                  className="hover:text-news-red transition-colors"
                >
                  Affiliate Registration
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-news-red transition-colors"
                >
                  Partner Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="hover:text-news-red transition-colors"
                >
                  RSS Feed Integration
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="hover:text-news-red transition-colors"
                >
                  API Documentation
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 pt-6 flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-white/60">
          <p>© {year} POWER NEWS 24 BHARAT. All rights reserved.</p>
          <p>
            Built with ❤️ using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
