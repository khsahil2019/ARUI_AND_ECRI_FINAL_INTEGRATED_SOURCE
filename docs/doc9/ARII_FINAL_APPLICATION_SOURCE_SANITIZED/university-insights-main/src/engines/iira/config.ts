export interface IiraDimensionDefinition {
  code: string;
  name: string;
  shortName: string;
  theme: string;
  metricCount: number;
  description: string;
}

export const IIRA_CONFIG = {
  code: 'iira' as const,
  name: 'Industry Integration Readiness Assessment',
  shortTitle: 'IIRA',
  version: 'iira-v3.0',
  tagline:
    'Comprehensive Benchmark for Industry Foresight, Partnerships, Work-Integrated Learning, Innovation & Transformation',
  domainsLabel: '11 Dimensions · 55 Metrics · 25 Evidence Packs',
  brandColor: '#312E81', // Indigo 900
  accentColor: '#4F46E5', // Indigo 600
  dimensions: [
    {
      code: 'D1',
      name: 'Industry Intelligence & Foresight',
      shortName: 'Foresight',
      theme: 'Market Intelligence & Forecasting',
      metricCount: 5,
      description:
        'Understanding present industry conditions, emerging sectors, technologies, roles and future signals.',
    },
    {
      code: 'D2',
      name: 'Industry Strategy & Future Engagement',
      shortName: 'Strategy',
      theme: 'Strategic Prioritisation & Roadmaps',
      metricCount: 5,
      description:
        'Identifying priority current/future industries and maintaining a deliberate engagement roadmap.',
    },
    {
      code: 'D3',
      name: 'Industry Ecosystem & Relationship Depth',
      shortName: 'Ecosystem',
      theme: 'Partnership Breadth & Depth',
      metricCount: 5,
      description:
        'Building meaningful relationships across employers, startups, SMEs, technology firms and public bodies.',
    },
    {
      code: 'D4',
      name: 'Industry-Integrated Education',
      shortName: 'Education',
      theme: 'Curricular Alignment & Co-Design',
      metricCount: 5,
      description:
        'Integrating industry input, expertise and real-world problems into programmes and learning.',
    },
    {
      code: 'D5',
      name: 'Work-Integrated Learning & Student Exposure',
      shortName: 'WIL',
      theme: 'Workplace Exposure & Practice',
      metricCount: 5,
      description:
        'Providing meaningful student exposure to workplaces, projects, internships and work-based learning.',
    },
    {
      code: 'D6',
      name: 'Faculty–Industry Integration',
      shortName: 'Faculty',
      theme: 'Academic Practice Renewal',
      metricCount: 5,
      description:
        'Keeping faculty connected to current professional practice, technologies and industry problems.',
    },
    {
      code: 'D7',
      name: 'Research, Knowledge & Technology Exchange',
      shortName: 'Research Exchange',
      theme: 'Translational Exchange',
      metricCount: 5,
      description:
        'Creating two-way movement of knowledge, expertise, research and technology between institution and industry.',
    },
    {
      code: 'D8',
      name: 'Industry-Funded Innovation & Venture Collaboration',
      shortName: 'Innovation',
      theme: 'Venture & Commercialisation',
      metricCount: 5,
      description:
        'Enabling industry to fund, co-develop, pilot, adopt or commercialise Institution technologies and solutions.',
    },
    {
      code: 'D9',
      name: 'Industry Outcomes & Strategic Value',
      shortName: 'Outcomes',
      theme: 'Ecosystem Value & Baselines',
      metricCount: 5,
      description:
        'Measuring value created for students, institution, industry and the wider ecosystem.',
    },
    {
      code: 'D10',
      name: 'Institutional Adaptation & Continuous Renewal',
      shortName: 'Adaptation',
      theme: 'Feedback Loops & Renewal',
      metricCount: 5,
      description:
        'Turning industry intelligence and feedback into institutional change and continuous renewal.',
    },
    {
      code: 'D11',
      name: 'International & Future Industry Positioning',
      shortName: 'Global Positioning',
      theme: 'Global Ecosystems & Emerging Horizons',
      metricCount: 5,
      description:
        'Building substantive cross-border industry relationships and positioning for future industry opportunities.',
    },
  ],
};
