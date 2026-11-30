import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGithub,
  faLinkedin,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/abdulkareemolumoh",
    icon: faGithub,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/abdulkareemolumoh/",
    icon: faLinkedin,
  },
  {
    label: "WhatsApp",
    href: "https://wa.link/5pupln",
    icon: faWhatsapp,
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} Quizzical</span>
      <div className="footer-social-links">
        {socialLinks.map(({ label, href, icon }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            key={label}
          >
            <FontAwesomeIcon icon={icon} aria-hidden="true" />
          </a>
        ))}
      </div>
    </footer>
  );
}
