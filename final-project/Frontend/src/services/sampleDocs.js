// Built-in sample documents so every feature can be tried without a backend.
const now = Date.now();

export const SAMPLE_DOCS = [
  {
    id: "sample-reading",
    title: "The Science of Accessible Reading",
    lang: "en",
    type: "pdf",
    sample: true,
    updated: now - 1000 * 60 * 42,
    progress: 34,
    tags: ["Research", "Accessibility"],
    pages: [
      {
        paragraphs: [
          "Reading is not the same experience for everyone. Visual acuity, color perception, attention and age all shape how comfortably a person can move through a page of text.",
          "Research in typography shows that small changes, such as wider line spacing or slightly larger letters, can noticeably reduce fatigue. These adjustments cost nothing to apply but are rarely offered to readers.",
        ],
        translations: [
          "القراءة ليست تجربة واحدة للجميع. فحدة البصر وإدراك الألوان والانتباه والعمر كلها تؤثر في مدى راحة الشخص أثناء التنقل بين سطور النص.",
          "تُظهر أبحاث الطباعة أن تغييرات صغيرة، مثل زيادة المسافة بين الأسطر أو تكبير الحروف قليلاً، يمكن أن تقلل التعب بشكل ملحوظ. هذه التعديلات لا تكلف شيئاً لكنها نادراً ما تُتاح للقراء.",
        ],
      },
      {
        paragraphs: [
          "People with ADHD often struggle to keep their place in dense paragraphs. Tools such as a reading ruler or a focus line limit the visible area, which helps the eyes stay on a single line of text.",
          "Bionic reading emphasizes the first letters of each word. The brain completes the rest of the word automatically, so many readers feel that they move through the text with less effort.",
        ],
        translations: [
          "يواجه الأشخاص المصابون باضطراب فرط الحركة وتشتت الانتباه صعوبة في تتبع موضعهم داخل الفقرات الكثيفة. وتساعد أدوات مثل مسطرة القراءة وخط التركيز على حصر المنطقة المرئية ليبقى النظر على سطر واحد.",
          "تُبرز القراءة السريعة الحروف الأولى من كل كلمة. يكمل الدماغ بقية الكلمة تلقائياً، لذلك يشعر كثير من القراء بأنهم يتقدمون في النص بجهد أقل.",
        ],
      },
      {
        paragraphs: [
          "Color should never be the only way to convey meaning. Approximately one in twelve men has some form of color vision deficiency, so interfaces need distinct shapes, labels and well chosen palettes.",
          "Listening is another path to understanding. Text to speech lets people absorb content while resting their eyes, and highlighting each spoken word helps them follow along with confidence.",
        ],
        translations: [
          "يجب ألا يكون اللون الوسيلة الوحيدة لنقل المعنى. فحوالي رجل من كل اثني عشر لديه شكل من أشكال عمى الألوان، لذا تحتاج الواجهات إلى أشكال وتسميات واضحة وألوان مدروسة.",
          "الاستماع طريق آخر للفهم. يتيح تحويل النص إلى كلام استيعاب المحتوى مع إراحة العينين، ويساعد تمييز كل كلمة منطوقة على المتابعة بثقة.",
        ],
      },
    ],
  },
  {
    id: "sample-arabic",
    title: "دليل القراءة الميسّرة",
    lang: "ar",
    type: "pdf",
    sample: true,
    updated: now - 1000 * 60 * 60 * 26,
    progress: 70,
    tags: ["عربي", "دليل"],
    pages: [
      {
        paragraphs: [
          "تهدف القراءة الميسّرة إلى جعل المحتوى الرقمي مفهوماً وسهل الوصول لجميع الناس. فالقارئ يستطيع تغيير حجم الخط والمسافات والألوان بما يناسب احتياجه.",
          "ينصح الخبراء باستخدام أسطر قصيرة ومسافات واسعة بين الأسطر. كما أن الخطوط الواضحة تقلل الجهد البصري وتساعد على متابعة الفكرة.",
        ],
        translations: [
          "Accessible reading aims to make digital content understandable and reachable for everyone. Readers can change font size, spacing and colors to fit their needs.",
          "Experts recommend short lines and generous spacing between lines. Clear typefaces also reduce visual effort and help readers follow the idea.",
        ],
      },
      {
        paragraphs: [
          "يمكن للاستماع إلى النص أن يكون بديلاً مريحاً للقراءة الطويلة. ويفضل أن يتم تمييز الكلمة الحالية لتسهيل المتابعة.",
          "وأخيراً، يجب حفظ تفضيلات القارئ حتى تبقى تجربته ثابتة في كل مرة يفتح فيها مستنداً جديداً.",
        ],
        translations: [
          "Listening to the text can be a comfortable alternative to long reading. Highlighting the current word is preferred to make following easier.",
          "Finally, the reader's preferences should be saved so the experience stays consistent every time a new document is opened.",
        ],
      },
    ],
  },
  {
    id: "sample-quickstart",
    title: "Clarity Studio Quick Start",
    lang: "en",
    type: "txt",
    sample: true,
    updated: now - 1000 * 60 * 60 * 72,
    progress: 100,
    tags: ["Guide"],
    pages: [
      {
        paragraphs: [
          "Welcome to Clarity Studio. Upload a document, then open it in the Smart Reader to see the original and a customizable text view side by side.",
          "Open the display menu in the reader to change font size, line spacing and letter spacing. Turn on a focus mode if long paragraphs feel overwhelming.",
          "Press the listen button to hear the page read aloud. The current word and sentence are highlighted so you never lose your place.",
        ],
      },
    ],
  },
];
