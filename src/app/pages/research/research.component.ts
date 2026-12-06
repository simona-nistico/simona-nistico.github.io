import { Component, OnInit } from '@angular/core';
import { Gtag } from 'angular-gtag';

export interface Subfield {
  rname: string;
  description: string;
}

export interface Research {
  id: string,
  rfield: string;
  description: string;
  subfield?: Subfield[];
}

@Component({
  selector: 'app-research',
  templateUrl: './research.component.html',
  styleUrls: ['./research.component.scss']
})

export class ResearchComponent implements OnInit {

  constructor(private gtag: Gtag) {
    this.gtag.event('screen_view', {
      'app_name': 'myApp',
      'screen_name': 'Home'
    });
  }

  ngOnInit(): void {
  }

  research: Research[] = [
    {
      id: '0',
      rfield: 'Explainable AI',
      description: 'Concerning xAI, her work explores various perspectives to address challenges relating to the opaqueness of sub-symbolic AI systems.',
      subfield: [
        {
          rname: 'Post-hoc explanation',
          description: 'Her research on post-hoc model explanation encompassed both textual and continuous data. Concerning textual data her work leveraged semantic neighbourhood generation, investigating both application-dependent and LLM-based approaches to produce richer local explanations. As for continuous data, her research work focused on designing more accurate explanations, even when dealing with data like images. In particular, a method based on building counterfactuals through masking models -- which are neural networks specialized in transforming samples to change black-box model outcomes -- has been developed. Moreover, she has also looked at the study of the outcome sensitivity to feature modification to find features having similar behaviour as a way to extract interpretable features in a black-box-driven way.',
        },
        {
          rname: 'Explainable Anomaly Detection',
          description: 'Her research efforts have also been invested in developing explainable by-design Anomaly Detection (AD) systems that assist decision-makers in taking effective actions. The bedrock of this research line is embedding the concept of explainability through an ad-hoc designed loss. The proposed loss is shaped to guide the network in accurately reconstructing normal features while intentionally poorly reconstructing the features that, according to the neural network, contribute to sample outlierness.',
        },
        {
          rname: 'Outlier explanation',
          description: 'Her work also addressed the outlier explanation problem by introducing a new perspective in sample outlierness description based on transformation-based justifications. Unlike existing methods that focus on subspaces or feature ranking, this explanation shape is aimed at providing users with multifaceted explanations that enhance their understanding of sample outlierness. The transformation itself illustrates how to modify the sample to remove factors contributing to its outlierness, while its application provides the user with an example of a normal instance similar to the outlier. Furthermore, to capture different peculiarities of the analysed samples, the method is designed to generate diverse explanations for a single instance. The above-described approach has been extended to handle groups of outliers, a less explored area in the literature. In this context, the method aims to identify a single transformation justifying all the outliers composing the group. Since groups are not known in advance, the method employs a hierarchical strategy in which outliers are grouped according to explanation fitness.',
        }
      ],
    },
    {
      id: '1',
      rfield: 'Federated Learning',
      description: 'Her research interests also extended to the area of Federated Learning (FL), for which a broad study has been carried out to analyse its issues in controlled environments. In her research, she investigated the combined use of clustering and partial personalisation of classification heads for classification performance improvement in non-IID scenarios. To enhance clients\' adaptation in these heterogeneous scenarios, exploiting the intuition that clients with similar data learn similar patterns, classification head weights are used to dynamically discover clusters of clients. The neural network of each local client is split into a globally-trained feature extractor and a cluster-side updated classification head, which is in charge of adapting to local data distribution. She is furthermore investigating green FL solutions to reduce the carbon footprint of these frameworks.',
    },
    {
      id: '2',
      rfield: 'Audio Super-resolution',
      description: 'Another explored area has been audio super-resolution, which focuses on restoring audio files with missing or corrupted information. The preliminary studies have primarily addressed the problem of missing high frequencies, which applies to scenarios where an inappropriate sampling rate or low-quality recording hardware results in the loss of information beyond a certain frequency threshold. To restore this data, a GAN-based approach leveraging vision transformers has been designed to generate the missing frequency range by leveraging the information available from the lower frequencies. Within this field, her efforts are currently committed to facing a more general scenario in which the missing frequencies are unknown.'
    }
  ];

  activeId: string = this.research[0].id;
  progress = 0; // 0..1

  private observer?: IntersectionObserver;
  private raf = 0;

  ngAfterViewInit(): void {
    // Observe sections for active highlight
    const sections = this.research
      .map((f) => document.getElementById(f.id))
      .filter((el): el is HTMLElement => !!el);

    this.observer = new IntersectionObserver(
      (entries) => {
        // Pick the most visible intersecting section
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];

        if (visible?.target?.id) this.activeId = visible.target.id;
      },
      {
        root: null,
        threshold: [0.25, 0.4, 0.55, 0.7],
        rootMargin: '-20% 0px -60% 0px',
      }
    );

    sections.forEach((s) => this.observer!.observe(s));

    // Progress updates
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.updateProgress();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('scroll', this.onScroll as any);
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  scrollTo(id: string) {
    const el = document.getElementById(id);
    if (!el) return;

    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private onScroll = () => {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.updateProgress();
    });
  };

  private updateProgress() {
    // Measure progress through the research content area
    const container = document.getElementById('research-root');
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const viewportH = window.innerHeight || document.documentElement.clientHeight;

    // rect.top: distance from viewport top to container top
    // When rect.top is 0 => start; when rect.bottom <= viewportH => end.
    const start = 0;
    const end = Math.max(1, rect.height - viewportH);

    // How far scrolled into the container:
    const scrolled = Math.min(end, Math.max(start, -rect.top));
    this.progress = Math.min(1, Math.max(0, scrolled / end));
  }
}
