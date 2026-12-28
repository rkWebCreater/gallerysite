import React, { useState } from 'react';
import { PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import styles from './ContactCardView.module.css';

export const ContactCardView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const { email, inquiryFormUrl, responseTime, acceptableTopics } = PORTFOLIO_PROFILE.contact;
  const hasEmail = Boolean(email.trim());
  const hasFormUrl = Boolean(inquiryFormUrl.trim());

  const handleCopyEmail = async () => {
    if (!hasEmail) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={cx(primitives.sectionLayout, styles.contactLayout)}>
      <div className={styles.contactHero}>
        <span className={primitives.subEyebrow} lang="en">
          CONTACT — {PORTFOLIO_PROFILE.nameEn}
        </span>
        <h2 className={styles.contactTitle}>
          フルリモート採用・業務委託・制作のご相談をお気軽にお問い合わせください。
        </h2>
        <p className={styles.contactDesc}>
          Web広告動画の制作からWeb制作・自動化ツール開発まで、柔軟にご相談いただけます。{responseTime}
        </p>

        {(hasEmail || hasFormUrl) && (
          <div className={styles.contactActions}>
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
                  <span>{copied ? 'コピーしました' : `${email} をコピー`}</span>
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
                <span>お問い合わせフォームを開く</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </div>

      <div className={styles.contactFooterGrid}>
        <div className={styles.topicBox}>
          <h3 className={primitives.subEyebrow}>ご相談いただける内容</h3>
          <ul className={styles.topicList} role="list">
            {acceptableTopics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={primitives.subEyebrow} lang="en">
            LINKS
          </h3>
          <ul className={styles.socialList} role="list">
            {PORTFOLIO_PROFILE.socials.map((soc) => (
              <li key={soc.label}>
                <a
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialLink}
                >
                  <span className={styles.socialName} lang="en">
                    {soc.label}
                  </span>
                  <span className={styles.socialHandle} lang="en">
                    {soc.handle} ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {import.meta.env.DEV && !hasEmail && !hasFormUrl && (
            <div className={styles.colophonNote}>
              <h3 className={primitives.subEyebrow} lang="en">
                DEV SETUP GUIDE
              </h3>
              <p className={styles.colophonHint}>
                <code className={primitives.inlineCode}>src/data/portfolioData.ts</code> の{' '}
                <code className={primitives.inlineCode}>contact.email</code> または{' '}
                <code className={primitives.inlineCode}>contact.inquiryFormUrl</code>{' '}
                を設定すると、メール送信・コピーボタン・フォームボタンが自動で表示されます（この案内は本番ビルドには出力されません）。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
