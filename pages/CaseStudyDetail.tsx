import React from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { SiteFooter, TopBar } from '../components/site/Parts';
import { caseStudies } from '../data/caseStudies';
import StudyView from './results/StudyView';

const CaseStudyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const at = caseStudies.findIndex(s => s.slug === id || s.id === Number(id)), study = caseStudies[at];

  if (!study) return (
    <SitePage>
      <SEO title="Page Not Found | Social Ninja's" description="This result could not be found." />
      <div className="sn post"><TopBar here="/case-studies" />
        <main id="main"><header className="read empty"><h1>This page is not here any more.</h1><p className="lead"><Link to="/case-studies">See our results</Link></p></header></main>
        <SiteFooter /></div>
    </SitePage>
  );

  const headline = study.isSample ? `Sample Playbook: ${study.mainMetric}-${study.metricLabel}` : `How We Scaled ${study.client}: ${study.mainMetric} ${study.metricLabel}`;
  const title = `${headline} | Social Ninja's`.length <= 60 ? `${headline} | Social Ninja's` : headline.length <= 60 ? headline : study.isSample ? `Sample ${study.mainMetric}-${study.metricLabel}` : `Case Study: ${study.mainMetric} ${study.metricLabel}`;
  return (
    <SitePage key={study.slug}>
      <SEO title={title} description={study.isSample
        ? `Sample playbook (not a client result): how Social Ninja's would approach ${study.client.toLowerCase()}: the usual problems and the steps we'd take.`
        : `Case study: how Social Ninja's helped ${study.client.toLowerCase()} reach ${study.mainMetric} ${study.metricLabel.toLowerCase()}. Background, problems, what we did and the results.`} />
      <StudyView study={study} next={caseStudies[(at + 1) % caseStudies.length]} />
    </SitePage>
  );
};

export default CaseStudyDetail;
