# HLD

High-level design: Markdown master, Word, HTML site and diagrams, one file per version (skill `create-hld`).

- v1.2 (10 Dec 2026): recommendations from the console reviews recorded as proposals (G1-16..22, C-26..30, DF-07, DF-08); v1.1 in archive/v1.1.
- v1.3 (10 Dec 2026): console review decisions recorded (G1-16..22 decided, C-26..30, DF-07/08, Onboarding state in 18.2); v1.2 in archive/v1.2.
- v1.4 (11 Dec 2026): data store changed from MongoDB to PostgreSQL 17 (Prisma; data dictionary now tables); v1.3 in archive/v1.3.
- v1.5 (11 Dec 2026): Project Structure v1.1 carried (Python tree without database access, records through platform-api; new library mail); v1.4 in archive/v1.4.
- v1.5 wording additions (12 Dec 2026, no version change): atomic refresh-token use and one session-end path (section 11), effects after commit (18.8), start-up check and central security settings (security misconfiguration row); the earlier file is in archive/v1.5-before-guideline-review.
- v1.6 (13 Dec 2026): decisions of 12 and 13 Dec carried: demonstration form on Railway with all functionality tested there, production on AWS (7.6.3, diagram B09); RabbitMQ, OpenSearch, Jenkins, Amazon RDS and EKS decided; platform-side second factor for platform administrators; `refresh_tokens` table (Appendix A.M2, 46 tables); library licence review list (9.1). v1.5 in archive/v1.5. Graphviz is not installed on this PC, so the H diagrams (unchanged) were reused from v1.5.
- v1.7 (14 Dec 2026): decision log G.6 extended to the build of TEN-01 and IDN-01 (S03 to S20, R2 to R11) and the owner answers of 14 Dec; no architecture change; v1.6 in archive/v1.6. Built with render_docx, render_html and verify (diagrams reused, Graphviz not installed); the Vercel site is not redeployed.
