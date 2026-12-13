# S06 - Questions for KCHSL: draft cover note (not sent)

Written for: the KCHSL contact, from Deepmindz presales. Review and send it yourself; nothing has been sent.

**Subject:** PDF Intelligence Platform - review pack and 29 questions for KCHSL

Dear KCHSL team,

We have prepared the first design pack for the PDF Intelligence Platform. It has three parts:

1. **Functional requirements (FRD v1)**, with the 27 clickable screens of the administration console.
2. **High-level design (HLD v1.1)**: architecture, hosting options, technology and project structure.
3. **Project structure v1**: how the code is organised.

Review site (password-protected; the password will be sent separately): https://pdf-intelligence-sow.vercel.app

**What we need from you.** The attached workbook, `PDFIntelligence_Open_Questions_for_KCHSL.xlsx`, has 29 questions: 25 about the console screens (CQ-01 to CQ-25) and 4 about the design (HQ-01 to HQ-04). Each has our assumption, which we use if you do not answer. Please fill the yellow columns (Agree, Disagree or Need to discuss, plus your answer or correction) and return the file by **[date to be agreed]**.

The questions that most affect cost and schedule:
- Which sign-in service you use (CQ-01, HQ-01).
- Which AI providers and models you allow first, and whether any must run only inside your own network (CQ-10).
- Where the first release is hosted: our AWS hosting or your own servers (HLD assumption C-01).
- Which plans and limits you offer (CQ-13), and which regions and clouds (CQ-05, CQ-19).
- Volumes, support hours and release windows (HQ-02 to HQ-04).

Three further items are open in the FRD (OI-005 to OI-007): which outside sources documents may arrive from, which host applications will first use the SDKs beyond KCHSL, and which outside AI providers to connect first. We will go through them with you on the call.

Kind regards,
Deepmindz presales

---

## Notes for you (not part of the email)

- Attach: `docs/FRD/PDFIntelligence_Open_Questions_for_KCHSL.xlsx`. The older workbook `PDFIntelligence_Queries_for_KCHSL.xlsx` holds the 79 answered questions only; do not send it as the question list.
- Send the site password through a different channel from the link.
- Fill in the return date and the KCHSL contact before sending.
- Next steps after the answers return: record them in the FRD master (S01 re-run for the affected items), then S07 estimate.
