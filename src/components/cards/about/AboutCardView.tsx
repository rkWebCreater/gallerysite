import React from 'react';
import { PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import styles from './AboutCardView.module.css';

export const AboutCardView: React.FC = () => {
  return (
    <div className={primitives.sectionLayout}>
      <div className={primitives.sectionHeading}>
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            About {PORTFOLIO_PROFILE.nameEn}
          </span>
          <span className={primitives.sectionTitleJa}>プロフィール・ツール・リモート適性</span>
        </h2>
      </div>

      <div className={styles.aboutGrid}>
        <div className={styles.aboutBio}>
          <div className={styles.aboutPortrait} aria-hidden="true">
            <span className={styles.aboutMonogram} lang="en">
              {PORTFOLIO_PROFILE.monogram}
            </span>
            <div className={styles.aboutCaption}>
              <span className={styles.aboutCaptionName}>{PORTFOLIO_PROFILE.nameJa}</span>
              <span className={styles.aboutCaptionRole}>{PORTFOLIO_PROFILE.roleJa}</span>
            </div>
          </div>

          <dl className={styles.factsGrid}>
            {PORTFOLIO_PROFILE.profileFacts.map((fact) => (
              <div key={fact.label} className={styles.factItem}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.aboutParagraphs}>
            {PORTFOLIO_PROFILE.bioParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>

        <div className={styles.aboutSide}>
          <div className={styles.panelBox}>
            <h3 className={primitives.subEyebrow}>対応可能な技術・ツール</h3>
            <div className={styles.toolGroups}>
              {PORTFOLIO_PROFILE.toolGroups.map((group) => (
                <div key={group.category} className={styles.toolGroup}>
                  <span className={styles.toolGroupLabel}>{group.category}</span>
                  <ul className={primitives.tagList} role="list">
                    {group.tools.map((tool) => (
                      <li key={tool} className={primitives.tagChip}>
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.panelBox}>
            <h3 className={primitives.subEyebrow}>フルリモートで大切にしている3つの視点</h3>
            <ol className={styles.principlesList} role="list">
              {PORTFOLIO_PROFILE.principles.map((item) => (
                <li key={item.label} className={styles.principlesItem}>
                  <span className={styles.principlesLabel} lang="en">
                    {item.label}
                  </span>
                  <p className={styles.principlesText}>{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
