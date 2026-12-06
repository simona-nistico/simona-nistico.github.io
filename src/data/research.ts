export type ResearchTopic = { title: string; text: string; paper?: { key: string; label: string } };

export type ResearchTheme = {
  id: string;
  icon: string;
  label: string;
  /** Card shown on the homepage. */
  home: { title: string; summary: string };
  intro?: string;
  topics: ResearchTopic[];
};

export const researchLead =
  'My work addresses the opaqueness of sub-symbolic AI systems and the reliability of learning in distributed settings, with selected applications of deep learning to signal restoration.';

export const researchThemes: ResearchTheme[] = [
  {
    id: 'xai',
    icon: 'visibility',
    label: 'Explainable AI',
    home: {
      title: 'Explanations for black-box models and anomalies',
      summary:
        'Post-hoc local explanations for text and continuous data, including LLM-based neighbourhood generation and counterfactuals via masking models; explainable-by-design anomaly detection; transformation-based explanations for single outliers and groups of outliers.',
    },
    intro:
      'I explore several perspectives on the opaqueness of sub-symbolic AI systems, from post-hoc explanations of black-box models to anomaly detectors that are explainable by design.',
    topics: [
      {
        title: 'Post-hoc explanation',
        text: 'For textual data, semantic neighbourhood generation with application-dependent and LLM-based approaches for richer local explanations. For continuous data and images, counterfactuals built through masking models, neural networks that transform samples to change the black-box outcome.',
        paper: { key: 'angiulli2025llime', label: 'LLiMe · Machine Learning 2025' },
      },
      {
        title: 'Explainable anomaly detection',
        text: 'Explainable-by-design detectors built on an ad-hoc loss: the network reconstructs normal features accurately and intentionally reconstructs poorly the features that make a sample anomalous, which become the explanation.',
        paper: { key: 'angiulli2025aexad', label: 'AE-XAD · Array 2025' },
      },
      {
        title: 'Outlier explanation',
        text: 'Transformation-based justifications: how to modify an outlier to remove what makes it anomalous, yielding a similar normal example. Multiple diverse explanations per sample, extended to groups of outliers discovered hierarchically.',
        paper: { key: 'angiulli2024subspace', label: 'M2OE · Machine Learning 2024' },
      },
    ],
  },
  {
    id: 'fl',
    icon: 'hub',
    label: 'Federated Learning',
    home: {
      title: 'Reliable and green federated learning',
      summary:
        'Non-IID scenarios addressed through client clustering and partial personalisation of classification heads, defences against combined poisoning attacks, and solutions that reduce the carbon footprint of federated training.',
    },
    intro:
      'A broad study of federated learning issues in controlled environments, focused on heterogeneous clients, robustness and sustainability.',
    topics: [
      {
        title: 'Non-IID clients',
        text: 'Clusters of clients discovered dynamically from classification-head weights; each network splits into a globally trained feature extractor and a cluster-side head that adapts to local data.',
      },
      {
        title: 'Robustness to poisoning',
        text: 'Defences against combined poisoning attacks based on marginal gain estimation.',
        paper: { key: 'bhanbhro2025magaclif', label: 'MAGA-CLIF · ADBIS 2025' },
      },
      {
        title: 'Green federated learning',
        text: 'Solutions that reduce the carbon footprint of federated frameworks, within the FAIR Spoke 9 on Green-Aware AI.',
      },
    ],
  },
  {
    id: 'audio',
    icon: 'graphic_eq',
    label: 'Audio super-resolution',
    home: {
      title: 'Audio super-resolution',
      summary:
        'Restoring missing high frequencies in audio recordings with a GAN-based approach built on vision transformers, now extended to the case where the missing frequency range is unknown.',
    },
    topics: [
      {
        title: 'Restoring missing frequencies',
        text: 'Restoring audio with missing or corrupted information. Preliminary studies addressed missing high frequencies caused by inappropriate sampling rates or low-quality hardware, with a GAN-based approach that uses vision transformers to generate the missing range from the lower frequencies. Current work targets the general case in which the missing frequencies are unknown.',
        paper: { key: 'nistico2023audio', label: 'Audio super-resolution via vision transformer · JIIS 2023' },
      },
    ],
  },
];
