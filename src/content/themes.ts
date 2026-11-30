import type { Localized } from "@/i18n/config";

export type Theme = {
  /** Nomina's own theme number (1–6). */
  number: number;
  slug: string;
  title: Localized;
  teaser: Localized;
  summary: Localized;
  intro: Localized;
  commitment: Localized;
  questions: Localized<string[]>;
  areas: Localized<ThemeArea[]>;
};

export type ThemeArea = {
  title: string;
  description: string;
};

/**
 * The six themes, in Nomina's numbering.
 * Bilingual editorial copy for Nomina's six research pillars.
 */
export const themes: Theme[] = [
  {
    number: 1,
    slug: "islamic-thought-ethics-local-traditions",
    title: {
      en: "Islamic Thought, Ethics, and Local Traditions",
      id: "Pemikiran Islam, Etika, dan Tradisi Lokal",
    },
    teaser: {
      en: "Where Islamic scholarship, ethical life, and local knowledge meet.",
      id: "Pertemuan khazanah Islam, etika, dan kearifan lokal.",
    },
    summary: {
      en: "Across Indonesia, Islam takes shape through conversations between scripture, scholarly interpretation, ethical reflection, and local ways of life. This pillar examines how these encounters inform moral choices, religious authority, and community practice. By placing classical scholarship alongside the questions people face today, we consider local traditions not as peripheral to Islam, but as part of the living, varied ways Muslims understand and practise their faith.",
      id: "Di berbagai wilayah Indonesia, pemahaman dan pengamalan Islam tumbuh melalui perjumpaan antara teks keagamaan, penafsiran ulama, refleksi etis, dan cara hidup setempat. Pilar ini mengkaji bagaimana perjumpaan tersebut memengaruhi pilihan moral, otoritas keagamaan, dan praktik komunitas. Dengan mempertemukan khazanah klasik dan persoalan masa kini, kami memandang tradisi lokal bukan sebagai unsur pinggiran, melainkan bagian dari cara umat Islam memahami dan menjalani agama.",
    },
    intro: {
      en: "We study how Islamic ideas move between texts, institutions, and everyday life. From pesantren and ulama networks to customary practices and contemporary public debates, our research follows how knowledge is interpreted, shared, and sometimes contested. We ask how inherited scholarship can illuminate present-day ethical questions, and how lived experience can enrich interpretation in return. Listening to scholars and community members helps us understand not only what people believe, but how they make sense of those beliefs in daily life.",
      id: "Kami meneliti bagaimana gagasan Islam bergerak di antara teks, lembaga, dan kehidupan sehari-hari. Dari pesantren dan jaringan ulama hingga praktik adat serta perdebatan publik, kajian kami menelusuri cara pengetahuan ditafsirkan, dibagikan, dan terkadang diperdebatkan. Kami mengkaji bagaimana khazanah keilmuan dapat menerangi persoalan etis masa kini, sekaligus bagaimana pengalaman hidup memperkaya penafsiran. Dengan mendengarkan akademisi dan anggota komunitas, kami memahami bukan hanya apa yang diyakini, tetapi juga bagaimana keyakinan itu dimaknai dalam keseharian.",
    },
    commitment: {
      en: "Nomina brings rigorous Islamic scholarship into sustained conversation with the ethical questions and lived realities of communities. We create space for local knowledge and thoughtful interpretation to inform public understanding and respectful dialogue.",
      id: "Nomina mempertemukan kajian Islam yang mendalam dengan pertanyaan etis dan pengalaman nyata masyarakat. Kami membuka ruang agar pengetahuan lokal dan penafsiran yang cermat turut memperkaya pemahaman publik serta dialog yang saling menghormati.",
    },
    questions: {
      en: [
        "How are classical Islamic sources interpreted in response to contemporary ethical dilemmas?",
        "How do local customs and community histories shape lived religious practice?",
        "How is religious authority built, shared, and debated in Indonesia today?",
      ],
      id: [
        "Bagaimana sumber-sumber Islam klasik ditafsirkan untuk menjawab dilema etis masa kini?",
        "Bagaimana adat dan sejarah komunitas membentuk praktik keagamaan sehari-hari?",
        "Bagaimana otoritas keagamaan dibangun, dibagikan, dan diperdebatkan di Indonesia saat ini?",
      ],
    },
    areas: {
      en: [
        {
          title: "Islamic intellectual traditions and contemporary interpretation",
          description: "We trace how classical sources and contemporary scholars respond to changing questions of belief, society, and public life.",
        },
        {
          title: "Ethics, moral reasoning, and public life",
          description: "We explore how religious and ethical principles inform moral choices, public debate, and everyday responsibilities.",
        },
        {
          title: "Pesantren, ulama, and networks of learning",
          description: "We study how pesantren, ulama, and learning networks share knowledge and shape religious life.",
        },
        {
          title: "Adat, local knowledge, and lived religion",
          description: "We examine how adat and local knowledge inform the ways communities understand and practise religion.",
        },
      ],
      id: [
        {
          title: "Tradisi intelektual Islam dan penafsiran kontemporer",
          description: "Kami menelusuri bagaimana khazanah klasik dan pemikiran ulama masa kini merespons perubahan dalam kehidupan beragama dan bermasyarakat.",
        },
        {
          title: "Etika, penalaran moral, dan kehidupan publik",
          description: "Kami mengkaji bagaimana prinsip agama dan etika membentuk pilihan moral, perdebatan publik, serta tanggung jawab sehari-hari.",
        },
        {
          title: "Pesantren, ulama, dan jaringan keilmuan",
          description: "Kami mempelajari peran pesantren, ulama, dan jaringan keilmuan dalam membagikan pengetahuan serta membentuk kehidupan beragama.",
        },
        {
          title: "Adat, pengetahuan lokal, dan praktik keagamaan",
          description: "Kami menelaah bagaimana adat dan pengetahuan lokal turut membentuk cara komunitas memahami dan menjalankan agama.",
        },
      ],
    },
  },
  {
    number: 2,
    slug: "education-critical-literacy-youth",
    title: {
      en: "Education, Critical Literacy and Youth",
      id: "Pendidikan, Literasi Kritis, dan Anak Muda",
    },
    teaser: {
      en: "Learning, critical literacy, and youth participation in public life.",
      id: "Pembelajaran, literasi kritis, dan partisipasi anak muda.",
    },
    summary: {
      en: "Young people encounter ideas about faith, identity, and citizenship at school, at home, in their communities, and online. This pillar examines how those learning environments shape their understanding of religion and public life. We work with educators and young people to strengthen critical literacy: the ability to assess sources, recognise perspective, ask thoughtful questions, and take part in civic conversations with confidence and care.",
      id: "Anak muda berjumpa dengan gagasan tentang iman, identitas, dan kewargaan di sekolah, rumah, komunitas, maupun ruang digital. Pilar ini mengkaji bagaimana lingkungan belajar tersebut membentuk pemahaman mereka tentang agama dan kehidupan publik. Bersama pendidik dan anak muda, kami mengembangkan literasi kritis: kecakapan menilai sumber, mengenali sudut pandang, mengajukan pertanyaan, serta berpartisipasi dalam percakapan kewargaan secara percaya diri dan bertanggung jawab.",
    },
    intro: {
      en: "Learning does not stop at the classroom door. Families, religious institutions, peer groups, and digital platforms all influence how young Indonesians make sense of belief and belonging. Our work studies these settings while creating opportunities for young people to learn with, and from, one another. We collaborate on programmes that make room for curiosity, careful listening, and evidence-based discussion, so that young people can shape public conversations rather than simply receive them.",
      id: "Proses belajar tidak berhenti di ruang kelas. Keluarga, lembaga keagamaan, kelompok sebaya, dan platform digital turut memengaruhi cara anak muda Indonesia memahami keyakinan dan rasa memiliki. Kami meneliti lingkungan tersebut sekaligus membuka ruang bagi mereka untuk belajar bersama. Melalui kerja sama dalam berbagai program, kami mendorong rasa ingin tahu, kesediaan mendengarkan, dan diskusi berbasis bukti agar anak muda dapat ikut membentuk percakapan publik, bukan hanya menerimanya.",
    },
    commitment: {
      en: "We work alongside young people and educators to build learning spaces where curiosity, critical inquiry, and respectful disagreement can grow. Our programmes value young people not only as learners, but as contributors to knowledge and public life.",
      id: "Bersama anak muda dan pendidik, kami membangun ruang belajar yang menumbuhkan rasa ingin tahu, sikap kritis, dan kesediaan menghargai perbedaan. Kami memandang anak muda bukan hanya sebagai peserta belajar, tetapi juga sebagai penyumbang gagasan bagi kehidupan publik.",
    },
    questions: {
      en: [
        "How do schools, families, communities, and digital platforms shape religious learning?",
        "What helps learners assess claims and sources in religious and civic discussions?",
        "How can young people participate as creators of knowledge and public discourse?",
      ],
      id: [
        "Bagaimana sekolah, keluarga, komunitas, dan platform digital membentuk pembelajaran agama?",
        "Apa yang membantu peserta didik menilai klaim dan sumber dalam diskusi keagamaan dan kewargaan?",
        "Bagaimana anak muda dapat berperan sebagai pencipta pengetahuan dan wacana publik?",
      ],
    },
    areas: {
      en: [
        {
          title: "Religious education across formal and community settings",
          description: "We look at how religious learning takes shape in schools, families, faith institutions, and community programmes.",
        },
        {
          title: "Critical, digital, and media literacy",
          description: "We support the skills to assess sources, recognise different perspectives, and navigate information across media.",
        },
        {
          title: "Youth leadership and civic participation",
          description: "We explore how young people can contribute to community life, public discussion, and decisions that affect them.",
        },
        {
          title: "Curriculum, pedagogy, and learning design",
          description: "We examine learning approaches and materials that encourage curiosity, reflection, and thoughtful exchange.",
        },
      ],
      id: [
        {
          title: "Pendidikan agama di sekolah dan lingkungan komunitas",
          description: "Kami melihat bagaimana pembelajaran agama berlangsung di sekolah, keluarga, lembaga keagamaan, dan program komunitas.",
        },
        {
          title: "Literasi kritis, digital, dan media",
          description: "Kami mengembangkan kecakapan untuk menilai sumber, mengenali beragam sudut pandang, dan menyikapi informasi di berbagai media.",
        },
        {
          title: "Kepemimpinan serta partisipasi kewargaan anak muda",
          description: "Kami mengkaji cara anak muda berkontribusi dalam kehidupan komunitas, diskusi publik, dan keputusan yang berdampak pada mereka.",
        },
        {
          title: "Kurikulum, pedagogi, dan desain pembelajaran",
          description: "Kami menelaah pendekatan dan bahan belajar yang menumbuhkan rasa ingin tahu, refleksi, dan pertukaran gagasan.",
        },
      ],
    },
  },
  {
    number: 3,
    slug: "pluralism-governance-of-diversity",
    title: {
      en: "Pluralism and Governance of Diversity",
      id: "Pluralisme dan Tata Kelola Keberagaman",
    },
    teaser: {
      en: "Fair governance and shared civic life across religious and cultural difference.",
      id: "Tata kelola yang adil dan kehidupan bersama dalam keberagaman.",
    },
    summary: {
      en: "Indonesia’s plural society is shaped by the ways laws, public institutions, and communities respond to religious and cultural difference. This pillar studies the policies and everyday practices that protect freedom of religion or belief, address unequal treatment, and sustain peaceful relations. We bring research into conversation with the people affected by these decisions, asking what fair governance looks like in practice and how people who rarely meet can build a more inclusive public life together.",
      id: "Kemajemukan Indonesia dibentuk oleh cara hukum, lembaga publik, dan komunitas merespons perbedaan agama dan budaya. Pilar ini mengkaji kebijakan serta praktik sehari-hari yang melindungi kebebasan beragama atau berkeyakinan, mengatasi perlakuan tidak setara, dan menjaga hubungan yang damai. Kami mempertemukan riset dengan pengalaman orang-orang yang terdampak oleh kebijakan tersebut. Bersama mereka, kami menelaah wujud tata kelola yang adil dan cara membangun kehidupan publik yang lebih inklusif.",
    },
    intro: {
      en: "Indonesia’s diversity offers a foundation for shared civic life, but it also asks difficult questions about power, recognition, and equal protection. We examine how laws and regulations are applied, how local initiatives resolve tensions, and whose voices are heard in public decisions. Our research is grounded in dialogue with community members, public officials, and civil society organisations. By making room for perspectives that do not often meet, we seek practical ways to protect difference and strengthen trust.",
      id: "Keberagaman Indonesia menjadi landasan bagi kehidupan bersama, sekaligus mengajukan pertanyaan penting tentang kuasa, pengakuan, dan perlindungan yang setara. Kami menelaah penerapan hukum dan peraturan, upaya lokal dalam meredakan ketegangan, serta suara yang hadir dalam pengambilan keputusan publik. Riset kami berangkat dari dialog dengan anggota komunitas, pejabat publik, dan organisasi masyarakat sipil. Dengan mempertemukan pandangan yang jarang bertemu, kami mencari cara nyata untuk melindungi perbedaan dan memperkuat kepercayaan.",
    },
    commitment: {
      en: "Nomina connects careful policy research with dialogue among communities and institutions. We work to translate principles of equal dignity into practical approaches that protect freedom of belief, address exclusion, and strengthen trust.",
      id: "Nomina menghubungkan riset kebijakan yang cermat dengan dialog antara komunitas dan lembaga. Kami berupaya menerjemahkan prinsip martabat yang setara menjadi langkah nyata untuk melindungi kebebasan berkeyakinan, mengatasi pengucilan, dan memperkuat kepercayaan.",
    },
    questions: {
      en: [
        "How do laws and public policies affect the rights and relationships of different communities?",
        "What local practices help people navigate disagreement and live together?",
        "Which institutional arrangements provide meaningful protection for freedom of religion or belief?",
      ],
      id: [
        "Bagaimana hukum dan kebijakan publik memengaruhi hak serta hubungan antarkomunitas?",
        "Praktik lokal apa yang membantu masyarakat menghadapi perbedaan dan hidup berdampingan?",
        "Tata kelembagaan seperti apa yang memberi perlindungan nyata bagi kebebasan beragama atau berkeyakinan?",
      ],
    },
    areas: {
      en: [
        {
          title: "Freedom of religion or belief and equal citizenship",
          description: "We study the laws, policies, and practices that protect freedom of religion or belief and equal rights in public life.",
        },
        {
          title: "Interfaith relations and local coexistence",
          description: "We learn from how people build trust, sustain cooperation, and navigate difference in their communities.",
        },
        {
          title: "Public policy, law, and institutional practice",
          description: "We examine how public decisions are made and implemented, and how they shape the lives of diverse communities.",
        },
        {
          title: "Dialogue, mediation, and conflict prevention",
          description: "We explore approaches that help communities address tensions, resolve disagreements, and prevent harm.",
        },
      ],
      id: [
        {
          title: "Kebebasan beragama atau berkeyakinan dan kewargaan setara",
          description: "Kami mengkaji hukum, kebijakan, dan praktik yang melindungi kebebasan beragama atau berkeyakinan serta hak yang setara.",
        },
        {
          title: "Relasi antariman dan kehidupan bersama di tingkat lokal",
          description: "Kami belajar dari upaya masyarakat membangun kepercayaan, menjaga kerja sama, dan menyikapi perbedaan.",
        },
        {
          title: "Kebijakan publik, hukum, dan praktik kelembagaan",
          description: "Kami menelaah proses penyusunan dan pelaksanaan keputusan publik serta dampaknya bagi komunitas yang beragam.",
        },
        {
          title: "Dialog, mediasi, dan pencegahan konflik",
          description: "Kami mengkaji pendekatan yang membantu komunitas merespons ketegangan, menyelesaikan perbedaan, dan mencegah dampak buruk.",
        },
      ],
    },
  },
  {
    number: 4,
    slug: "philanthropy-economy-environment",
    title: {
      en: "Philanthropy, Economy, and Environment",
      id: "Filantropi, Ekonomi, dan Lingkungan",
    },
    teaser: {
      en: "Faith-inspired giving, fair livelihoods, and a sustainable future.",
      id: "Filantropi keagamaan, penghidupan layak, dan masa depan lestari.",
    },
    summary: {
      en: "Zakat, waqf, and other forms of giving move resources through communities and carry ideas about responsibility and the common good. This pillar examines how these traditions are governed, who they reach, and what impact they have on people’s lives. We also study the ethical choices behind economic activity and the links between social wellbeing and environmental care, asking how faith-inspired initiatives can respond to inequality today without compromising the needs of future generations.",
      id: "Zakat, wakaf, dan berbagai bentuk kedermawanan mengalirkan sumber daya di tengah masyarakat sekaligus membawa gagasan tentang tanggung jawab dan kemaslahatan bersama. Pilar ini mengkaji tata kelolanya, kelompok yang dijangkau, serta dampaknya bagi kehidupan. Kami juga meneliti pilihan etis dalam kegiatan ekonomi dan hubungan antara kesejahteraan sosial dengan kepedulian lingkungan. Pertanyaan utamanya: bagaimana inisiatif yang terinspirasi nilai keagamaan dapat menjawab ketimpangan tanpa mengabaikan kebutuhan generasi mendatang?",
    },
    intro: {
      en: "Philanthropy is more than the transfer of funds: it reflects relationships of trust, priorities, and accountability. We work with researchers, practitioners, and communities to understand how zakat, waqf, and sadaqah are organised and experienced across Indonesia. Our inquiry connects Islamic economic ethics with questions of livelihood, inequality, and environmental change. This allows us to consider both the promise of community-led initiatives and the conditions they need to create lasting, fair outcomes.",
      id: "Filantropi bukan sekadar penyaluran dana; di dalamnya terdapat relasi kepercayaan, penentuan prioritas, dan tanggung jawab. Bersama peneliti, praktisi, dan komunitas, kami memahami bagaimana zakat, wakaf, dan sedekah dikelola serta dirasakan manfaatnya di berbagai wilayah Indonesia. Kajian kami menghubungkan etika ekonomi Islam dengan persoalan penghidupan, ketimpangan, dan perubahan lingkungan. Dengan demikian, kami dapat melihat potensi inisiatif komunitas sekaligus kondisi yang diperlukan agar manfaatnya adil dan berkelanjutan.",
    },
    commitment: {
      en: "We partner with practitioners and communities to examine how resources are managed and whom they benefit. Nomina supports approaches that connect economic justice, accountable philanthropy, and care for the environment and future generations.",
      id: "Kami bermitra dengan praktisi dan komunitas untuk mengkaji pengelolaan sumber daya serta pihak yang merasakan manfaatnya. Nomina mendukung pendekatan yang menghubungkan keadilan ekonomi, filantropi yang akuntabel, dan kepedulian terhadap lingkungan serta generasi mendatang.",
    },
    questions: {
      en: [
        "How do governance and accountability shape the reach of Islamic philanthropy?",
        "How can economic activity balance livelihoods, fairness, and social responsibility?",
        "What roles do religious communities play in responding to environmental change?",
      ],
      id: [
        "Bagaimana tata kelola dan akuntabilitas memengaruhi jangkauan filantropi Islam?",
        "Bagaimana kegiatan ekonomi menyeimbangkan penghidupan, keadilan, dan tanggung jawab sosial?",
        "Apa peran komunitas keagamaan dalam merespons perubahan lingkungan?",
      ],
    },
    areas: {
      en: [
        {
          title: "Zakat, waqf, sadaqah, and philanthropic governance",
          description: "We explore how Islamic giving is organised, made accountable, and directed to meet community needs.",
        },
        {
          title: "Islamic economic ethics and fair livelihoods",
          description: "We consider how ethical principles can support dignified work, fair opportunities, and shared prosperity.",
        },
        {
          title: "Faith, ecology, and environmental responsibility",
          description: "We examine how religious values inform care for nature and responses to environmental change.",
        },
        {
          title: "Community resilience and sustainable development",
          description: "We study initiatives that strengthen communities while supporting inclusive and lasting development.",
        },
      ],
      id: [
        {
          title: "Zakat, wakaf, sedekah, dan tata kelola filantropi",
          description: "Kami mengkaji bagaimana filantropi Islam dikelola secara akuntabel dan diarahkan untuk menjawab kebutuhan masyarakat.",
        },
        {
          title: "Etika ekonomi Islam dan penghidupan yang layak",
          description: "Kami menelaah bagaimana prinsip etis dapat mendukung pekerjaan yang bermartabat, kesempatan yang adil, dan kesejahteraan bersama.",
        },
        {
          title: "Agama, ekologi, dan tanggung jawab lingkungan",
          description: "Kami mengkaji bagaimana nilai keagamaan memandu kepedulian terhadap alam dan respons atas perubahan lingkungan.",
        },
        {
          title: "Ketahanan komunitas dan pembangunan berkelanjutan",
          description: "Kami mempelajari inisiatif yang memperkuat komunitas sekaligus mendorong pembangunan yang inklusif dan berkelanjutan.",
        },
      ],
    },
  },
  {
    number: 5,
    slug: "gender-minorities-social-justice",
    title: {
      en: "Gender, Minorities, and Social Justice",
      id: "Gender, Minoritas, dan Keadilan Sosial",
    },
    teaser: {
      en: "Dignity, rights, and equal participation across social differences.",
      id: "Martabat, hak, dan partisipasi setara dalam masyarakat.",
    },
    summary: {
      en: "Experiences of gender, faith, and social belonging shape who can exercise their rights and participate in public life. This pillar examines the institutions, interpretations, and everyday relationships that create or challenge those differences. We place the perspectives of women and minority communities at the centre of our research, working towards a clearer understanding of the barriers they face and the changes that can support dignity, equal opportunity, and a more just society.",
      id: "Pengalaman terkait gender, agama, dan rasa memiliki memengaruhi kesempatan seseorang untuk menggunakan hak dan berpartisipasi dalam kehidupan publik. Pilar ini mengkaji lembaga, penafsiran, dan relasi sehari-hari yang mempertahankan ataupun mengubah ketimpangan tersebut. Kami menempatkan perspektif perempuan dan komunitas minoritas sebagai bagian penting dari riset, untuk memahami hambatan yang mereka hadapi serta perubahan yang dapat memperkuat martabat, kesempatan setara, dan keadilan sosial.",
    },
    intro: {
      en: "Questions of justice are felt in ordinary settings: at home, at work, in places of worship, and when people seek public services. We listen to women, religious minorities, and communities whose experiences are often missing from policy debates. Our research explores how social norms and religious interpretations influence access to safety, representation, and opportunity. We also examine practices and ideas that can widen participation, affirm equal citizenship, and make institutions more responsive to the people they serve.",
      id: "Persoalan keadilan hadir dalam berbagai ruang kehidupan: di rumah, tempat kerja, rumah ibadah, dan saat masyarakat mengakses layanan publik. Kami mendengarkan pengalaman perempuan, minoritas agama, dan komunitas yang kerap luput dari perdebatan kebijakan. Riset kami menelaah pengaruh norma sosial dan penafsiran agama terhadap akses atas rasa aman, keterwakilan, dan kesempatan. Kami juga mengkaji praktik serta gagasan yang dapat memperluas partisipasi, meneguhkan kewargaan setara, dan mendorong lembaga agar lebih tanggap terhadap masyarakat.",
    },
    commitment: {
      en: "Nomina places lived experience at the centre of research and dialogue. We work to make space for perspectives that are often overlooked and to support public practices that protect dignity, equal rights, and meaningful participation.",
      id: "Nomina menempatkan pengalaman hidup sebagai bagian utama dalam riset dan dialog. Kami membuka ruang bagi perspektif yang kerap terabaikan serta mendukung praktik publik yang melindungi martabat, kesetaraan hak, dan partisipasi yang bermakna.",
    },
    questions: {
      en: [
        "How do religious interpretations and social norms shape gender relations and opportunities?",
        "What institutional and everyday barriers limit minority communities’ access to rights?",
        "How can community and religious actors contribute to fairer, more inclusive public life?",
      ],
      id: [
        "Bagaimana penafsiran agama dan norma sosial membentuk relasi gender serta kesempatan?",
        "Hambatan kelembagaan dan keseharian apa yang membatasi akses komunitas minoritas terhadap hak?",
        "Bagaimana komunitas dan aktor keagamaan dapat mendorong kehidupan publik yang lebih adil dan inklusif?",
      ],
    },
    areas: {
      en: [
        {
          title: "Gender, Islamic interpretation, and social norms",
          description: "We explore how religious interpretation and social expectations shape gender relations, choices, and opportunities.",
        },
        {
          title: "Minority rights, recognition, and protection",
          description: "We examine the barriers minority communities face and the measures that uphold their rights and dignity.",
        },
        {
          title: "Inclusive citizenship and equal participation",
          description: "We consider what enables people from diverse backgrounds to participate fully in civic and public life.",
        },
        {
          title: "Advocacy, public services, and access to justice",
          description: "We study how advocacy and responsive services can improve access to rights, support, and fair treatment.",
        },
      ],
      id: [
        {
          title: "Gender, penafsiran Islam, dan norma sosial",
          description: "Kami mengkaji bagaimana penafsiran agama dan harapan sosial membentuk relasi gender, pilihan, serta kesempatan.",
        },
        {
          title: "Hak, pengakuan, dan perlindungan kelompok minoritas",
          description: "Kami menelaah hambatan yang dihadapi kelompok minoritas serta langkah yang dapat menjaga hak dan martabat mereka.",
        },
        {
          title: "Kewargaan inklusif dan partisipasi setara",
          description: "Kami mengkaji hal-hal yang memungkinkan masyarakat dari berbagai latar belakang berpartisipasi penuh dalam kehidupan publik.",
        },
        {
          title: "Advokasi, layanan publik, dan akses terhadap keadilan",
          description: "Kami mempelajari bagaimana advokasi dan layanan yang tanggap dapat memperluas akses terhadap hak, dukungan, dan perlakuan adil.",
        },
      ],
    },
  },
  {
    number: 6,
    slug: "dawah-digital-media-technology",
    title: {
      en: "Da’wah, Digital Media, and Technology",
      id: "Dakwah, Media Digital, dan Teknologi",
    },
    teaser: {
      en: "Religious life, public debate, and responsibility in a digital age.",
      id: "Kehidupan beragama, perdebatan publik, dan tanggung jawab digital.",
    },
    summary: {
      en: "Digital platforms have become important spaces where people encounter religious ideas, learn from public figures, and debate matters of shared concern. This pillar studies how platform design, online communication, and emerging technologies shape religious authority and public trust. We analyse the circulation of narratives and disinformation while working with communities to encourage thoughtful, inclusive communication and responsible technology use in a rapidly changing media environment.",
      id: "Platform digital kini menjadi ruang penting bagi masyarakat untuk berjumpa dengan gagasan keagamaan, belajar dari tokoh publik, dan membahas persoalan bersama. Pilar ini mengkaji bagaimana desain platform, komunikasi daring, dan teknologi baru membentuk otoritas keagamaan serta kepercayaan publik. Kami menelaah peredaran narasi dan disinformasi, sekaligus bekerja bersama komunitas untuk mendorong komunikasi yang reflektif dan inklusif serta penggunaan teknologi yang bertanggung jawab.",
    },
    intro: {
      en: "Religious learning and discussion increasingly take place through videos, social media, messaging groups, and other digital services. These spaces create new opportunities for connection, while also raising questions about credibility, influence, and harm. We examine how religious messages are produced and shared, how algorithms affect visibility, and how people assess what they see. Working with educators, communicators, and communities, we explore ways to make digital da’wah informed, responsible, and open to diverse audiences.",
      id: "Pembelajaran dan perbincangan keagamaan semakin berlangsung melalui video, media sosial, grup pesan, dan berbagai layanan digital. Ruang ini membuka peluang baru untuk terhubung, sekaligus memunculkan pertanyaan tentang kredibilitas, pengaruh, dan risiko. Kami mengkaji cara pesan keagamaan diproduksi dan dibagikan, dampak algoritma terhadap keterlihatan, serta cara masyarakat menilai informasi. Bersama pendidik, komunikator, dan komunitas, kami mencari pendekatan dakwah digital yang berwawasan, bertanggung jawab, dan terbuka bagi beragam khalayak.",
    },
    commitment: {
      en: "We combine research on digital media with practical dialogue among educators, communicators, and communities. Nomina encourages informed, inclusive religious communication and responsible technology use grounded in care for people and public trust.",
      id: "Kami memadukan riset media digital dengan dialog bersama pendidik, komunikator, dan komunitas. Nomina mendorong komunikasi keagamaan yang berwawasan dan inklusif, serta penggunaan teknologi secara bertanggung jawab dengan memperhatikan kepentingan masyarakat dan kepercayaan publik.",
    },
    questions: {
      en: [
        "How do creators, platforms, and audiences shape religious authority online?",
        "How do misleading and polarising narratives travel through digital networks?",
        "What principles can guide the responsible use of AI and other emerging technologies?",
      ],
      id: [
        "Bagaimana kreator, platform, dan khalayak membentuk otoritas keagamaan di ruang digital?",
        "Bagaimana narasi menyesatkan dan memecah belah menyebar melalui jejaring digital?",
        "Prinsip apa yang dapat memandu penggunaan AI dan teknologi baru secara bertanggung jawab?",
      ],
    },
    areas: {
      en: [
        {
          title: "Digital da’wah and online religious learning",
          description: "We study how people share religious knowledge online and how digital spaces shape learning and participation.",
        },
        {
          title: "Discourse, narratives, and platform cultures",
          description: "We examine how online narratives develop, circulate, and influence conversations about religion and society.",
        },
        {
          title: "Disinformation, hate speech, and public trust",
          description: "We investigate how harmful or misleading content affects communities, public dialogue, and confidence in information.",
        },
        {
          title: "AI, technology ethics, and digital responsibility",
          description: "We explore ethical questions around emerging technologies and ways to use them with care and accountability.",
        },
      ],
      id: [
        {
          title: "Dakwah digital dan pembelajaran agama daring",
          description: "Kami mengkaji cara masyarakat berbagi pengetahuan agama secara daring serta pengaruh ruang digital terhadap pembelajaran.",
        },
        {
          title: "Wacana, narasi, dan budaya platform",
          description: "Kami menelaah bagaimana narasi daring terbentuk, menyebar, dan memengaruhi percakapan tentang agama dan masyarakat.",
        },
        {
          title: "Disinformasi, ujaran kebencian, dan kepercayaan publik",
          description: "Kami meneliti dampak informasi menyesatkan atau konten berbahaya terhadap komunitas, dialog publik, dan kepercayaan.",
        },
        {
          title: "AI, etika teknologi, dan tanggung jawab digital",
          description: "Kami mengkaji persoalan etis seputar teknologi baru dan cara menggunakannya secara bijak serta bertanggung jawab.",
        },
      ],
    },
  },
];

export function getTheme(slug: string): Theme | undefined {
  return themes.find((t) => t.slug === slug);
}

export function getThemeByNumber(n: number): Theme | undefined {
  return themes.find((t) => t.number === n);
}
