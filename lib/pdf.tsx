import React from "react";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Devotional } from "@/types/devotional";
import { formatDevotionalDate, formatMonthHeading } from "@/lib/date";

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 54,
    paddingHorizontal: 48,
    backgroundColor: "#FFFFFF",
    color: "#0A0A0A",
    fontFamily: "Times-Roman",
  },
  headerBar: {
    borderBottomWidth: 2,
    borderBottomColor: "#D4AF37",
    paddingBottom: 12,
    marginBottom: 18,
  },
  churchName: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: "#8C681B",
    marginBottom: 4,
  },
  metaRow: {
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#5D5D5D",
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontFamily: "Times-Bold",
    color: "#0A0A0A",
    lineHeight: 1.25,
  },
  scriptureBox: {
    backgroundColor: "#FAF8F3",
    borderLeftWidth: 3,
    borderLeftColor: "#D4AF37",
    padding: 12,
    marginBottom: 12,
  },
  scriptureRef: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#8C681B",
    marginBottom: 4,
  },
  scriptureText: {
    fontSize: 11.5,
    fontFamily: "Times-Italic",
    lineHeight: 1.5,
    color: "#141414",
  },
  addRefs: {
    fontSize: 9.5,
    fontFamily: "Helvetica",
    color: "#4F4F4F",
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: "#0A0A0A",
    marginTop: 12,
    marginBottom: 5,
  },
  paragraph: {
    fontSize: 11,
    lineHeight: 1.6,
    color: "#141414",
    marginBottom: 8,
  },
  bullet: {
    fontSize: 10.5,
    lineHeight: 1.5,
    color: "#262626",
    marginBottom: 4,
    paddingLeft: 8,
  },
  meditationBox: {
    marginTop: 8,
    padding: 10,
    backgroundColor: "#FAF8F3",
    borderLeftWidth: 2,
    borderLeftColor: "#D4AF37",
  },
  prayerBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: "#0A0A0A",
    color: "#FFFFFF",
  },
  prayerLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#D4AF37",
    marginBottom: 4,
  },
  prayerText: {
    fontSize: 11,
    fontFamily: "Times-Italic",
    lineHeight: 1.55,
    color: "#FFFFFF",
  },
  declarationBox: {
    marginTop: 10,
    padding: 12,
    borderWidth: 1.5,
    borderColor: "#D4AF37",
    backgroundColor: "#FDF9EC",
  },
  declarationLabel: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#8C681B",
    marginBottom: 4,
  },
  declarationText: {
    fontSize: 10.5,
    fontFamily: "Times-Bold",
    lineHeight: 1.5,
    color: "#0A0A0A",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    borderTopWidth: 1,
    borderTopColor: "#E7E2D6",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8.5,
    fontFamily: "Helvetica",
    color: "#6D6D6D",
  },
});

function DevotionalPageContent({ devotional }: { devotional: Devotional }) {
  return (
    <Page size="A4" style={styles.page}>
      <View style={styles.headerBar}>
        <Text style={styles.churchName}>
          Grace Generation Revival Centre · {devotional.seriesTitle || "2027 Daily Devotional"}
        </Text>
        <Text style={styles.metaRow}>
          Day {devotional.dayNumber} · {formatDevotionalDate(devotional.date)}
          {devotional.monthlyTheme ? ` · ${devotional.monthlyTheme}` : ""}
        </Text>
        <Text style={styles.title}>{devotional.title}</Text>
      </View>

      <View style={styles.scriptureBox}>
        <Text style={styles.scriptureRef}>{devotional.leadScriptureRef} (KJV)</Text>
        <Text style={styles.scriptureText}>"{devotional.leadScriptureText}"</Text>
      </View>

      {devotional.additionalRefs && devotional.additionalRefs.length > 0 && (
        <Text style={styles.addRefs}>
          Additional Reading: {devotional.additionalRefs.join(" · ")}
        </Text>
      )}

      {devotional.keyNote && (
        <View>
          <Text style={styles.sectionHeading}>Key Note</Text>
          <Text style={styles.paragraph}>{devotional.keyNote}</Text>
        </View>
      )}

      {(devotional.sections || []).map((sec) => (
        <View key={sec.id}>
          <Text style={styles.sectionHeading}>{sec.heading}</Text>
          {(sec.body || "")
            .replace(/\*([^*]+)\*/g, "$1")
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((p, idx) => (
              <Text key={idx} style={styles.paragraph}>
                {p.trim()}
              </Text>
            ))}
        </View>
      ))}

      {(devotional.appliedQuestions || []).length > 0 && (
        <View>
          <Text style={styles.sectionHeading}>Practical Application</Text>
          {(devotional.appliedQuestions || []).map((q, i) => (
            <Text key={i} style={styles.bullet}>
              {i + 1}. {q}
            </Text>
          ))}
        </View>
      )}

      {devotional.reflectionQuestions && devotional.reflectionQuestions.length > 0 && (
        <View>
          <Text style={styles.sectionHeading}>Reflection &amp; Meditation</Text>
          {devotional.reflectionQuestions.map((q, i) => (
            <Text key={i} style={styles.bullet}>
              • {q}
            </Text>
          ))}
        </View>
      )}

      {devotional.meditation && (
        <View style={styles.meditationBox}>
          <Text style={styles.scriptureRef}>MEDITATION</Text>
          <Text style={styles.scriptureText}>{devotional.meditation}</Text>
        </View>
      )}

      <View style={styles.prayerBox}>
        <Text style={styles.prayerLabel}>Prayer</Text>
        <Text style={styles.prayerText}>{devotional.prayerFocus}</Text>
      </View>

      {devotional.dailyDeclaration && (
        <View style={styles.declarationBox}>
          <Text style={styles.declarationLabel}>Daily Declaration</Text>
          <Text style={styles.declarationText}>{devotional.dailyDeclaration}</Text>
        </View>
      )}

      <View style={styles.footer} fixed>
        <Text>Grace Generation Revival Centre (GGRC)</Text>
        <Text>{devotional.slug}</Text>
      </View>
    </Page>
  );
}

function DevotionalPdfDocument({ devotional }: { devotional: Devotional }) {
  return (
    <Document
      title={`${devotional.title} — GGRC Daily Devotional`}
      author="Grace Generation Revival Centre"
    >
      <DevotionalPageContent devotional={devotional} />
    </Document>
  );
}

export async function renderDevotionalPdf(devotional: Devotional): Promise<Buffer> {
  return renderToBuffer(<DevotionalPdfDocument devotional={devotional} />);
}

export async function renderMonthlyPdfBooklet(
  month: string,
  devotionals: Devotional[]
): Promise<Buffer> {
  const heading = formatMonthHeading(month);
  return renderToBuffer(
    <Document
      title={`GGRC Daily Devotional — ${heading}`}
      author="Grace Generation Revival Centre"
    >
      {devotionals.map((d) => (
        <DevotionalPageContent key={d.slug} devotional={d} />
      ))}
    </Document>
  );
}
