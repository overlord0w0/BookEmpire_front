import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../i18n/LanguageContext";

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <div className="footer-brand-title">BookEmpire</div>
          <div className="footer-contact-block">
            <p>{t.footer.contactUs}</p>
            <p>+380 87 643 22</p>
            <p>Gmail: bookempire.swap@gmail.com</p>
          </div>
        </div>

        <div className="footer-col">
          <h4>{t.footer.navigation}</h4>
          <ul>
            <li>
              <Link to="/catalog">{t.footer.findBook}</Link>
            </li>
            <li>
              <Link to="/publish">{t.footer.publishBook}</Link>
            </li>
            <li>
              <Link to="/profile">{t.footer.myAccount}</Link>
            </li>
            <li>
              <Link to="/chat">{t.footer.messages}</Link>
            </li>
            <li>
              <Link to="/catalog">{t.footer.categories}</Link>
            </li>
            <li>
              <Link to="/catalog">{t.footer.booksNearYou}</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t.footer.company}</h4>
          <ul>
            <li>
              <Link to="/">{t.footer.aboutUs}</Link>
            </li>
            <li>
              <Link to="/">{t.footer.privacyPolicy}</Link>
            </li>
            <li>
              <Link to="/">{t.footer.exchangeRules}</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t.footer.forPartners}</h4>
          <ul>
            <li>
              <Link to="/">{t.footer.partnerships}</Link>
            </li>
            <li>
              <Link to="/">{t.footer.becomePartner}</Link>
            </li>
            <li>
              <Link to="/">{t.footer.advertise}</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-copyright">{t.footer.rights}</div>
    </footer>
  );
};
