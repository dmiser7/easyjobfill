/*
 * File:
 *   interview-notes-document.js
 *
 * Description:
 *   Builds the Interview Notes document from the template form, and exports it as a
 *   Word file (.docx) or a PDF. Everything runs in the browser.
 */

import { createElement as h } from 'react';

export const LOCATION_OPTIONS = Object.freeze([
  { value: 'commutable', label: 'Commutable' },
  { value: 'relocation', label: 'Open to relocation' },
  { value: 'remote', label: 'N/A (remote)' },
]);

export const WORK_AUTH_OPTIONS = Object.freeze([
  { value: 'us_citizen', label: 'US Citizen' },
  { value: 'green_card', label: 'Green Card (Permanent Resident)' },
  { value: 'visa', label: 'Visa', detailLabel: 'Visa type (e.g. H-1B, TN, L-1, E-3)' },
  { value: 'ead', label: 'Work Permit (EAD)', detailLabel: 'EAD category (e.g. F-1 OPT, STEM OPT, H-4, asylum)' },
  { value: 'other', label: 'Other', detailLabel: 'Describe the work authorization' },
]);

/** Work authorization types that need the specific type written in. */
export const workAuthNeedsDetail = (value) =>
  Boolean(WORK_AUTH_OPTIONS.find((o) => o.value === value)?.detailLabel);

export const EMPTY_INTERVIEW_NOTES = Object.freeze({
  candidateName: '',
  phone: '',
  jobTitle: '',
  jobLocation: '',
  locationType: '',
  locationDetail: '',
  workAuth: '',
  visaType: '',
  payRequirements: '',
  employmentContext: '',
  experienceSummary: '',
  introMessage: '',
  introEdited: false,
});

export const defaultIntroMessage = (values) => {
  const name = values.candidateName?.trim() || 'this candidate';
  const job = values.jobTitle?.trim();
  const place = values.jobLocation?.trim();
  return (
    `I'm pleased to present ${name}${job ? ` for the ${job} position` : ''}${
      job && place ? ` in ${place}` : ''
    }. ` +
    "Below are the notes from the candidate's interview, covering location, work " +
    'authorization, pay requirements and the experience most relevant to this role.'
  );
};

const optionLabel = (options, value) => options.find((o) => o.value === value)?.label || '';

export const describeLocation = (values) => {
  const detail = values.locationDetail?.trim();
  switch (values.locationType) {
    case 'commutable':
      return detail ? `Commutable (${detail})` : 'Commutable';
    case 'relocation':
      return detail ? `Open to relocation (currently in ${detail})` : 'Open to relocation';
    case 'remote':
      return 'N/A (remote)';
    default:
      return '';
  }
};

export const describeWorkAuth = (values) => {
  const label = optionLabel(WORK_AUTH_OPTIONS, values.workAuth);
  const detail = values.visaType?.trim();
  if (!workAuthNeedsDetail(values.workAuth)) return label;
  if (values.workAuth === 'other') return detail || '';
  return detail ? `${label}: ${detail}` : label;
};

/** Returns a list of problems; empty when the notes are ready to export. */
export const validateInterviewNotes = (values) => {
  const problems = [];
  if (!values.candidateName?.trim()) problems.push("the candidate's name");
  if (!values.phone?.trim()) problems.push('a phone number');
  if (!values.jobTitle?.trim()) problems.push('the job');
  if (!values.locationType) problems.push('the location');
  if (values.locationType && values.locationType !== 'remote' && !values.locationDetail?.trim()) {
    problems.push('where the candidate is located');
  }
  if (!values.workAuth) problems.push('the work authorization');
  if (workAuthNeedsDetail(values.workAuth) && !values.visaType?.trim()) {
    problems.push('the specific work authorization type');
  }
  if (!values.payRequirements?.trim()) problems.push('the pay requirements');
  if (!values.experienceSummary?.trim()) problems.push('the relevant experience summary');
  return problems;
};

/** Everything the Word file, the PDF and the on-screen preview show, in order. */
export const buildInterviewNotesModel = (values) => {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return {
    title: 'Candidate Interview Notes',
    subtitle: [
      values.jobTitle?.trim() ? `Position: ${values.jobTitle.trim()}` : null,
      values.jobLocation?.trim() ? `Location: ${values.jobLocation.trim()}` : null,
      date,
    ]
      .filter(Boolean)
      .join('  |  '),
    greeting: 'Dear Hiring Manager,',
    intro: values.introEdited ? values.introMessage : defaultIntroMessage(values),
    details: [
      ['Candidate', values.candidateName?.trim()],
      ['Phone', values.phone?.trim()],
      ['Location', describeLocation(values)],
      ['Work authorization', describeWorkAuth(values)],
      ['Pay requirements', values.payRequirements?.trim()],
    ],
    sections: [
      {
        heading: 'Job changes and employment gaps',
        body: values.employmentContext?.trim() || 'None noted.',
      },
      {
        heading: 'Relevant experience',
        body: values.experienceSummary?.trim(),
      },
    ],
  };
};

export const interviewNotesFileName = (values, extension) => {
  const base = (values.candidateName || 'Candidate')
    .trim()
    .replace(/[^A-Za-z0-9 _.-]/g, '')
    .replace(/\s+/g, ' ');
  return `${base || 'Candidate'} - Interview Notes.${extension}`;
};

export const downloadBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

const splitParagraphs = (text) =>
  (text || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

const BRAND = '1F3A8A';
const MUTED = '6B7280';

/* ---------------- Word (.docx) ---------------- */

export async function createInterviewNotesDocx(model) {
  const {
    BorderStyle,
    Document,
    Packer,
    Paragraph,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
    ShadingType,
  } = await import('docx');

  const font = 'Calibri';
  const p = (text, opts = {}) =>
    new Paragraph({
      spacing: { after: opts.after ?? 120 },
      children: [new TextRun({ text, font, size: opts.size ?? 22, bold: opts.bold, color: opts.color })],
    });

  const thin = { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' };
  const detailRows = model.details.map(
    ([label, value]) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 2900, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F3F4F6' },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [p(label, { bold: true, after: 0 })],
          }),
          new TableCell({
            width: { size: 6820, type: WidthType.DXA },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [p(value || '', { after: 0 })],
          }),
        ],
      })
  );

  const children = [
    p(model.title, { size: 36, bold: true, color: BRAND, after: 60 }),
    p(model.subtitle, { size: 20, color: MUTED, after: 240 }),
    p(model.greeting, { after: 160 }),
    ...splitParagraphs(model.intro).map((t) => p(t, { after: 200 })),
    new Table({
      width: { size: 9720, type: WidthType.DXA },
      columnWidths: [2900, 6820],
      borders: {
        top: thin,
        bottom: thin,
        left: thin,
        right: thin,
        insideHorizontal: thin,
        insideVertical: thin,
      },
      rows: detailRows,
    }),
    p('', { after: 120 }),
  ];

  model.sections.forEach((section) => {
    children.push(p(section.heading, { size: 26, bold: true, color: BRAND, after: 80 }));
    splitParagraphs(section.body).forEach((t) => children.push(p(t, { after: 160 })));
  });


  const doc = new Document({
    creator: 'easyJOBFILL',
    title: model.title,
    styles: { default: { document: { run: { font, size: 22 } } } },
    sections: [
      {
        properties: {
          page: { margin: { top: 1080, bottom: 1080, left: 1260, right: 1260 } },
        },
        children,
      },
    ],
  });
  return Packer.toBlob(doc);
}

/* ---------------- PDF ---------------- */

export async function createInterviewNotesPdf(model) {
  const { Document, Page, Text, View, StyleSheet, pdf } = await import('@react-pdf/renderer');

  const s = StyleSheet.create({
    page: { padding: 48, fontSize: 11, fontFamily: 'Helvetica', color: '#111827', lineHeight: 1.45 },
    title: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: `#${BRAND}` },
    subtitle: { fontSize: 10, color: `#${MUTED}`, marginTop: 4, marginBottom: 18 },
    rule: { borderBottomWidth: 2, borderBottomColor: `#${BRAND}`, marginBottom: 16 },
    para: { marginBottom: 10 },
    table: { borderWidth: 1, borderColor: '#D1D5DB', marginVertical: 8 },
    row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#D1D5DB' },
    rowLast: { flexDirection: 'row' },
    label: { width: '32%', backgroundColor: '#F3F4F6', padding: 6, fontFamily: 'Helvetica-Bold' },
    value: { width: '68%', padding: 6 },
    heading: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: `#${BRAND}`, marginTop: 14, marginBottom: 6 },
  });

  const doc = h(
    Document,
    { title: model.title, creator: 'easyJOBFILL' },
    h(
      Page,
      { size: 'LETTER', style: s.page },
      h(Text, { style: s.title }, model.title),
      h(Text, { style: s.subtitle }, model.subtitle),
      h(View, { style: s.rule }),
      h(Text, { style: s.para }, model.greeting),
      ...splitParagraphs(model.intro).map((t, i) => h(Text, { key: `i${i}`, style: s.para }, t)),
      h(
        View,
        { style: s.table, wrap: false },
        ...model.details.map(([label, value], i) =>
          h(
            View,
            { key: label, style: i === model.details.length - 1 ? s.rowLast : s.row },
            h(Text, { style: s.label }, label),
            h(Text, { style: s.value }, value || '')
          )
        )
      ),
      ...model.sections.flatMap((section, si) => [
        h(Text, { key: `h${si}`, style: s.heading }, section.heading),
        ...splitParagraphs(section.body).map((t, i) =>
          h(Text, { key: `s${si}-${i}`, style: s.para }, t)
        ),
      ])
    )
  );
  return pdf(doc).toBlob();
}
