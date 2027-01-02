import React, { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import styles from './ContactCardView.module.css';

export const ContactCardView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const { email, inquiryFormUrl, responseTime, acceptableTopics } = PORTFOLIO_PROFILE.contact;
  const hasEmail = Boolean(email.trim());
  const hasFormUrl = Boolean(inquiryFormUrl.trim());
  const hasDirectContact = hasEmail || hasFormUrl;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    if (!hasEmail) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={cx(primitives.sectionLayout, styles.contactLayout)}>
      <div className={primitives.sectionHeading}>
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            Contact
          </span>
          <span className={primitives.sectionTitleJa}>お問い合わせ</span>
        </h2>
      </div>

      <div className={styles.panel}>
        <h3 className={styles.headline}>制作・採用のご相談はお気軽に。</h3>
        <p className={styles.desc}>
          Web広告動画制作・Web実装・業務委託のご相談に対応しています。{responseTime}
        </p>

        <ul className={styles.topicPills} role="list" aria-label="ご相談内容">
          {acceptableTopics.map((topic) => (
            <li key={topic} className={styles.topicPill}>
              {topic}
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          {hasEmail && (
            <>
              <a
                href={`mailto:${email}`}
                className={cx(primitives.button, primitives.buttonSolid)}
              >
                <span>メールで問い合わせる</span>
                <span aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                className={cx(primitives.button, primitives.buttonGhost)}
                onClick={handleCopyEmail}
              >
                <span>{copied ? 'コピーしました' : 'アドレスをコピー'}</span>
              </button>
            </>
          )}

          {hasFormUrl && (
            <a
              href={inquiryFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                primitives.button,
                hasEmail ? primitives.buttonGhost : primitives.buttonSolid
              )}
            >
              <span>お問い合わせフォーム</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}

          {PORTFOLIO_PROFILE.socials.map((soc) => (
            <a
              key={soc.label}
              href={soc.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                primitives.button,
                hasDirectContact ? primitives.buttonGhost : primitives.buttonSolid
              )}
            >
              <span>
                {soc.label} — {soc.handle}
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>

      {import.meta.env.DEV && !hasDirectContact && (
        <div className={styles.devNote}>
          <span className={primitives.subEyebrow} lang="en">
            DEV SETUP GUIDE
          </span>
          <p className={styles.devHint}>
            <code className={primitives.inlineCode}>src/data/portfolioData.ts</code> の{' '}
            <code className={primitives.inlineCode}>contact.email</code> または{' '}
            <code className={primitives.inlineCode}>contact.inquiryFormUrl</code>{' '}
            を設定すると、メール送信・コピー・フォームボタンが表示されます（本番ビルドには出力されません）。
          </p>
        </div>
      )}
    </div>
  );
};
