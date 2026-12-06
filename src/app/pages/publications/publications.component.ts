import { Component, OnInit } from '@angular/core';

export interface Publication {
  title: string;
  authors: string;
  venue: string;
  year: number;
  github?: string;
  type?: 'Journal' | 'Conference' | 'Book Chapter' | 'Workshop' | 'Preprint';
}

@Component({
  selector: 'app-publications',
  templateUrl: './publications.component.html',
  styleUrls: ['./publications.component.scss']
})
export class PublicationsComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

  publications: Publication[] = [
    {
      title: 'Issues in federated learning: some experiments and preliminary results',
      authors: 'J. Bhanbhro, S. Nisticò, L. Palopoli',
      venue: 'Scientific Reports, 14(1), 1–15',
      year: 2024,
      type: 'Journal',
    },
    {
      title: 'Explaining outliers and anomalous groups via subspace density contrastive loss',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò, L. Palopoli',
      venue: 'Machine Learning, 113(10), 7565–7589',
      year: 2024,
      type: 'Journal',
      github: 'https://github.com/AIDALab-DIMES/M2OE',
    },
    {
      title: 'Large Language Models-Based Local Explanations of Text Classifiers',
      authors: 'F. Angiulli, F. De Luca, F. Fassetti, S. Nisticò',
      venue: 'International Conference on Discovery Science, 19–35',
      year: 2024,
      type: 'Conference',
    },
    {
      title: 'Towards reliable machine learning',
      authors: 'S. Nisticò',
      venue: 'European Conference on Advances in Databases and Information Systems, 631–638',
      year: 2023,
      type: 'Conference',
    },
    {
      title: 'Counterfactuals explanations for outliers via subspaces density contrastive loss',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò, L. Palopoli',
      venue: 'International Conference on Discovery Science, 159–173',
      year: 2023,
      type: 'Conference',
      github: 'https://github.com/AIDALab-DIMES/M2OE',
    },
    {
      title: 'Audio super-resolution via vision transformer',
      authors: 'S. Nisticò, L. Palopoli, A.P. Romano',
      venue: 'Journal of Intelligent Information Systems, 1–15',
      year: 2023,
      type: 'Journal',
    },
    {
      title: 'Outlier explanation through masking models',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò, L. Palopoli',
      venue: 'European Conference on Advances in Databases and Information Systems, 392–406',
      year: 2022,
      type: 'Conference',
    },
    {
      title: 'Finding local explanations through masking models',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò',
      venue: 'International Conference on Intelligent Data Engineering and Automated Learning',
      year: 2021,
      type: 'Conference',
    },
    {
      title: 'Local interpretable classifier explanations with self-generated semantic features',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò',
      venue: 'International Conference on Discovery Science, 401–410',
      year: 2021,
      type: 'Conference',
    },
    {
      title: 'LLiMe: enhancing text classifier explanations with large language models',
      authors: 'F. Angiulli, F. De Luca, F. Fassetti, S. Nisticò',
      venue: 'Machine Learning, 114(12)',
      year: 2025,
      type: 'Journal',
    },
    {
      title: 'Maga-clif: Defending FL from combined poisoning attacks with marginal gain estimation',
      authors: 'J. Bhanbhro, S. Nisticò',
      venue: 'European Conference on Advances in Databases and Information Systems, 457–466',
      year: 2025,
      type: 'Conference',
    },
    {
      title: 'Improving local interpretable classifier explanations exploiting self-generated semantic features',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò',
      venue: 'Neural Computing and Applications, 1–25',
      year: 2025,
      type: 'Journal',
    },
    {
      title: 'Adversarial Anomaly Explanation',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò, L. Palopoli',
      venue: 'Information Systems Frontiers, 1–23',
      year: 2025,
      type: 'Journal',
    },
    {
      title: 'Explaining anomalies through semi-supervised Autoencoders',
      authors: 'F. Angiulli, F. Fassetti, L. Ferragina, S. Nisticò',
      venue: 'Array, 100537',
      year: 2025,
      type: 'Journal',
      github: 'https://github.com/AIDALab-DIMES/AE-XAD.'
    },
    {
      title: 'Explaining evolving outliers for uncovering key aspects of the green comparative advantage',
      authors: 'F. Angiulli, F. Fassetti, S. Nisticò, L. Palopoli',
      venue: 'Array, 100518',
      year: 2025,
      type: 'Journal',
      github: 'https://github.com/AIDALab-DIMES/M2OE'
    },
    {
      title: 'Artificial Intelligence',
      authors: 'F. Scarcello, S. Nisticò, L. Palopoli',
      venue: 'Encyclopedia of Bioinformatics and Computational Biology (2nd Ed.)',
      year: 2025,
      type: 'Book Chapter',
    },
    {
      title: 'A Clustering-based Approach for Interpreting Black-box Models',
      authors: 'L. Ferragina, S. Nisticò',
      venue: 'CEUR Workshop Proceedings, 3741, 595–603',
      year: 2024,
      type: 'Workshop',
    },
    {
      title: 'A Semi-automatic Data Generator for Query Answering',
      authors: 'F. Angiulli, A. Del Prete, F. Fassetti, S. Nisticò',
      venue: 'International Symposium on Methodologies for Intelligent Systems, 106–114',
      year: 2022,
      type: 'Conference',
    },
    {
      title: 'Learning and detecting stuttering disorders',
      authors: 'F. Fassetti, I. Fassetti, S. Nisticò',
      venue: 'IFIP International Conference on Artificial Intelligence Applications and Innovations',
      year: 2019,
      type: 'Conference',
    },
    {
      title: 'Stream analysis for detecting stuttering episodes',
      authors: 'F. Fassetti, I. Fassetti, S. Nisticò',
      venue: 'ExLing 2019, 25, 77',
      year: 2019,
      type: 'Conference',
    },
  ];

}
