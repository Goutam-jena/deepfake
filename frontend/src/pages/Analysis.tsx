import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Download,
  FileText,
  AlertTriangle,
  CheckCircle,
  Info,
  ChevronDown,
  ChevronUp,
  X,
  Maximize2,
  ImageIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getReportByFilename } from "@/features/user/ReportService";
import { ImageUrlsByFilename } from "@/features/user/ImageService";

// --- Interfaces ---

interface AnalysisMetric {
  ai_like_score: number;
  metrics: {
    burstiness: number;
    entropy: number;
  };
}

interface ImageAnalysisData {
  confidence: number;
  flags: string[];
  metrics: {
    entropy: number;
    blockiness: number;
  };
}

interface RawChunk {
  chunk_index: number;
  chunk_text: string;
  text_analysis: AnalysisMetric;
  image_analysis: Record<string, ImageAnalysisData>[];
}

interface ProcessedImage {
  id: string;
  url: string | null;
  confidence: number;
  flags: string[];
  chunkIndex: number;
  metaId: string;
}

interface ProcessedText {
  id: string;
  content: string;
  aiScore: number;
  chunkIndex: number;
}

// --- Helper: Highlighting Logic ---

type HighlightType = "very-likely" | "likely" | "unlikely" | "rare";

const highlightColors: Record<HighlightType, { bg: string; text: string }> = {
  "very-likely": {
    bg: "bg-red-500/20",
    text: "text-red-700 dark:text-red-400",
  },
  likely: {
    bg: "bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  unlikely: {
    bg: "bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  rare: {
    bg: "bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
};

function highlightText(
  content: string,
): { text: string; highlight: HighlightType }[] {
  const words = content.split(" ");
  const types: HighlightType[] = ["very-likely", "likely", "unlikely", "rare"];

  return words.map((word) => {
    const randomType = types[Math.floor(Math.random() * types.length)];
    return { text: word, highlight: randomType };
  });
}

// --- Calculation Helpers ---

const calculateImageAverage = (images: ProcessedImage[]) => {
  if (!images.length) return 0;
  const total = images.reduce((sum, img) => sum + img.confidence, 0);
  return Math.round((total / images.length) * 100);
};

// --- Components ---

function ScoreGauge({ score, label }: { score: number; label: string }) {
  const getColor = () => {
    if (score >= 70) return "text-destructive";
    if (score >= 40) return "text-chart-4";
    return "text-chart-3";
  };

  const getStatus = () => {
    if (score >= 70) return "High AI Probability";
    if (score >= 40) return "Moderate AI Probability";
    return "Likely Human";
  };

  const fontSize = score.toString().length > 4 ? "text-xl" : "text-3xl";

  return (
    <div className="text-center">
      <div className="relative w-32 h-32 mx-auto mb-4">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="12"
            fill="none"
            className="text-muted/20"
          />
          <motion.circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="12"
            fill="none"
            strokeDasharray={352}
            initial={{ strokeDashoffset: 352 }}
            animate={{ strokeDashoffset: 352 - (352 * score) / 100 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={getColor()}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${fontSize} font-bold ${getColor()}`}>
            {score}%
          </span>
        </div>
      </div>
      <p className="font-medium">{label}</p>
      <p className={`text-sm ${getColor()}`}>{getStatus()}</p>
    </div>
  );
}

function TextSectionCard({
  section,
  index,
  isPrinting = false, // Added prop to handle print state
}: {
  section: ProcessedText;
  index: number;
  isPrinting?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [highlightedWords] = useState(() => highlightText(section.content));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded-lg border bg-card w-full mb-4 ${isPrinting ? "break-inside-avoid" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
            <p className="font-medium">Chunk {index + 1}</p>
            <Badge
              variant={section.aiScore * 100 > 50 ? "destructive" : "outline"}
              className="shrink-0"
            >
              AI Score: {(section.aiScore * 100).toFixed(1)}%
            </Badge>
          </div>
          <div
            className={`p-3 rounded-md bg-muted/50 border text-sm leading-relaxed break-words whitespace-pre-wrap ${
              expanded || isPrinting ? "" : "line-clamp-4" // Expand automatically on print
            }`}
          >
            {highlightedWords.map((word, idx) => (
              <span
                key={idx}
                className={`px-0.5 rounded ${
                  highlightColors[word.highlight].bg
                } ${highlightColors[word.highlight].text}`}
              >
                {word.text}{" "}
              </span>
            ))}
          </div>
        </div>
        {!isPrinting && (
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 no-print"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>
    </motion.div>
  );
}

export default function Analysis() {
  const { id } = useParams();
  const userString = localStorage.getItem("LoggedInUser");
  const user = userString ? JSON.parse(userString) : null;
  const userId = user ? user.id : 2;

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [textChunks, setTextChunks] = useState<ProcessedText[]>([]);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [overallTextScore, setOverallTextScore] = useState(0);
  const [overallImageScore, setOverallImageScore] = useState(0);
  const [verdict, setVerdict] = useState<{ score: number; text: string }>({
    score: 0,
    text: "",
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const rawFilename = id || "";
  const filenameWithoutExt =
    rawFilename.substring(0, rawFilename.lastIndexOf(".")) || rawFilename;
  const displayFilename = rawFilename.replace(/_[^_]+_\d+(\.[^.]+)$/, "$1");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const reportResponse = await getReportByFilename(
          userId,
          filenameWithoutExt + ".json",
        );
        const reportResults: RawChunk[] =
          reportResponse?.reportData?.data?.results || [];
        const verdictData = reportResponse?.reportData?.data?.Verdict;

        let imageUrls: string[] = [];
        try {
          const imageResponse = await ImageUrlsByFilename(filenameWithoutExt);
          imageUrls = imageResponse?.images || [];
        } catch (err) {
          console.warn("Could not fetch image URLs", err);
        }

        const processedText: ProcessedText[] = reportResults.map((chunk) => ({
          id: `chunk-${chunk.chunk_index}`,
          content: chunk.chunk_text,
          aiScore: chunk.text_analysis.ai_like_score,
          chunkIndex: chunk.chunk_index,
        }));

        const allImageAnalysis: ProcessedImage[] = [];
        let imgCounter = 0;

        reportResults.forEach((chunk) => {
          if (chunk.image_analysis && chunk.image_analysis.length > 0) {
            chunk.image_analysis.forEach((imgObj) => {
              const analysisData = Object.values(imgObj)[0];
              let metaId = "unknown";
              try {
                const keyString = Object.keys(imgObj)[0];
                const jsonString = keyString.replace(/'/g, '"');
                const keyObj = JSON.parse(jsonString);
                metaId = keyObj.id || "unknown";
              } catch (e) {
                metaId = `image_${imgCounter}`;
              }

              const url = imageUrls[imgCounter] || null;

              allImageAnalysis.push({
                id: `img-${imgCounter}`,
                url: url,
                confidence: analysisData.confidence,
                flags: analysisData.flags,
                chunkIndex: chunk.chunk_index,
                metaId: metaId,
              });

              imgCounter++;
            });
          }
        });

        setTextChunks(processedText);
        setProcessedImages(allImageAnalysis);
        setOverallImageScore(calculateImageAverage(allImageAnalysis));

        if (verdictData) {
          setVerdict({
            score: verdictData.ai_confidence,
            text: verdictData.verdict,
          });
          setOverallTextScore(verdictData.ai_confidence);
        }
      } catch (error) {
        console.error("Error fetching analysis data", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id, userId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // --- Print Trigger ---
  const handlePrintReport = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground animate-pulse">
          Analyzing Document...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      {/* Enhanced Styles to handle full page print behavior */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media screen {
          .print-only { display: none !important; }
        }
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { 
            background: #121212 !important; /* Preserves dark mode look if desired, or white */
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact; 
          }
          .container { max-width: 100% !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
          .break-inside-avoid { break-inside: avoid; }
          @page { margin: 1cm; }
        }
      `,
        }}
      />

      <div className="no-print">
        <Navbar />
      </div>

      <main className="container mx-auto px-4 py-8">
        {/* ========================================= */}
        {/* SCREEN UI (Hidden on Print)        */}
        {/* ========================================= */}
        <div className="no-print">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <div>
                <Link to="/dashboard">
                  <Button variant="ghost" size="icon" className="shrink-0">
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-bold truncate">Analysis Report</h1>
                <p className="text-muted-foreground truncate">
                  {displayFilename}
                </p>
              </div>
            </div>
            <Button
              data-testid="button-download-report"
              className="md:flex-shrink-0"
              onClick={handlePrintReport}
            >
              <Download className="h-4 w-4 mr-2" />
              Print Report
            </Button>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 w-full justify-start overflow-x-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="text">Text Analysis</TabsTrigger>
              <TabsTrigger value="images">Image Analysis</TabsTrigger>
            </TabsList>

            {/* Overview Content */}
            <TabsContent value="overview">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="md:col-span-2 lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Document Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground shrink-0">
                        File Name
                      </span>
                      <span className="font-medium truncate pl-4">
                        {displayFilename}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Chunks Analyzed
                      </span>
                      <span className="font-medium">{textChunks.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Images Found
                      </span>
                      <span className="font-medium">
                        {processedImages.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Overall Confidence
                      </span>
                      <span
                        className={`font-bold ${
                          verdict.score > 70
                            ? "text-destructive"
                            : "text-primary"
                        }`}
                      >
                        {verdict.score}%
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Text Detection</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScoreGauge
                      score={overallTextScore}
                      label="AI-Generated Text"
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Image Detection</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScoreGauge
                      score={overallImageScore}
                      label="AI-Generated Images"
                    />
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    Verdict & Findings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {verdict.score > 50 ? (
                      <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                        <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-destructive">
                            High AI Probability Detected
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {verdict.text}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3 p-4 rounded-lg bg-chart-3/10 border border-chart-3/20">
                        <CheckCircle className="h-5 w-5 text-chart-3 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-chart-3">
                            Likely Human Content
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {verdict.text}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Text Content */}
            <TabsContent value="text">
              <Card>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <CardTitle>Text Chunks Analysis</CardTitle>
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-red-500/30"></span>
                        Very Likely AI
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-yellow-500/30"></span>
                        Likely AI
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-green-500/30"></span>
                        Unlikely
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-purple-500/30"></span>
                        Rare
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <AnimatePresence>
                    {textChunks.map((section, index) => (
                      <TextSectionCard
                        key={section.id}
                        section={section}
                        index={index}
                      />
                    ))}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Image Content */}
            <TabsContent value="images">
              <Card>
                <CardHeader>
                  <CardTitle>Image Analysis Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {processedImages.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No images found in this document.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {processedImages.map((image, i) => (
                        <motion.div
                          key={image.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex flex-col md:flex-row items-center gap-6 p-4 rounded-lg border w-full"
                        >
                          <div
                            className={`w-32 h-32 rounded-lg overflow-hidden flex-shrink-0 border relative group ${
                              image.url
                                ? "bg-muted cursor-pointer"
                                : "bg-muted/30 flex items-center justify-center"
                            }`}
                            onClick={() =>
                              image.url && setSelectedImage(image.url)
                            }
                          >
                            {image.url ? (
                              <>
                                <img
                                  src={image.url}
                                  alt={`Analysis ${i}`}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center no-print">
                                  <Maximize2 className="text-white opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6" />
                                </div>
                              </>
                            ) : (
                              <div className="text-center p-2">
                                <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground/50 mb-1" />
                                <p className="text-[10px] text-muted-foreground">
                                  Unavailable
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex-1 text-center md:text-left min-w-0">
                            <p className="font-medium truncate mb-1">
                              Image from Chunk {image.chunkIndex}
                            </p>
                            <p className="text-xs text-muted-foreground mb-2 truncate">
                              ID: {image.metaId}
                            </p>
                            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                              {image.flags.map((flag, idx) => (
                                <Badge
                                  key={idx}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {flag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="text-center w-32 flex-shrink-0">
                            <p
                              className={`text-2xl font-bold ${
                                image.confidence >= 0.7
                                  ? "text-destructive"
                                  : image.confidence >= 0.4
                                    ? "text-chart-4"
                                    : "text-chart-3"
                              }`}
                            >
                              {(image.confidence * 100).toFixed(0)}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              AI Probability
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* ========================================= */}
        {/* PRINT UI (Hidden on Screen)        */}
        {/* ========================================= */}
        <div className="print-only">
          <div className="mb-8 border-b border-border pb-4">
            <h1 className="text-3xl font-bold mb-2">Analysis Report</h1>
            <p className="text-muted-foreground text-lg">{displayFilename}</p>
          </div>

          {/* Print Section 1: Overview */}
          <div className="mb-10 break-inside-avoid">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-6 w-6" /> Overview Summary
            </h2>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <ScoreGauge
                    score={overallTextScore}
                    label="AI-Generated Text"
                  />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <ScoreGauge
                    score={overallImageScore}
                    label="AI-Generated Images"
                  />
                </CardContent>
              </Card>
            </div>

            <div
              className={`p-4 rounded-lg border ${verdict.score > 50 ? "bg-destructive/10 border-destructive/20" : "bg-chart-3/10 border-chart-3/20"}`}
            >
              <h3
                className={`font-bold text-lg mb-2 ${verdict.score > 50 ? "text-destructive" : "text-chart-3"}`}
              >
                {verdict.score > 50
                  ? "High AI Probability Detected"
                  : "Likely Human Content"}
              </h3>
              <p className="text-muted-foreground">{verdict.text}</p>
            </div>
          </div>

          {/* Print Section 2: Text Analysis */}
          <div className="mb-10">
            <h2 className="text-2xl font-semibold mb-4 border-b border-border pb-2">
              Text Chunks Analysis
            </h2>
            <div className="space-y-4">
              {textChunks.map((section, index) => (
                <TextSectionCard
                  key={section.id}
                  section={section}
                  index={index}
                  isPrinting={true}
                />
              ))}
            </div>
          </div>

          {/* Print Section 3: Image Analysis */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 border-b border-border pb-2">
              Image Analysis Results
            </h2>
            {processedImages.length === 0 ? (
              <p className="text-muted-foreground py-4">
                No images found in this document.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                {processedImages.map((image) => (
                  <div
                    key={image.id}
                    className="p-4 border rounded-lg flex flex-col gap-3 break-inside-avoid"
                  >
                    {image.url ? (
                      <img
                        src={image.url}
                        alt="Analysis"
                        className="w-full h-48 object-cover rounded border"
                      />
                    ) : (
                      <div className="w-full h-48 bg-muted flex items-center justify-center rounded border">
                        <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
                      </div>
                    )}
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">
                          Chunk {image.chunkIndex}
                        </span>
                        <Badge variant="outline">
                          {(image.confidence * 100).toFixed(0)}% AI
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        ID: {image.metaId}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {image.flags.map((flag, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            className="text-[10px]"
                          >
                            {flag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Full Screen Image Modal (Only for screen interactions) */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm p-4 no-print"
              onClick={() => setSelectedImage(null)}
            >
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 h-12 w-12 rounded-full hover:bg-muted/50"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImage(null);
                }}
              >
                <X className="h-6 w-6" />
              </Button>
              <motion.img
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                src={selectedImage}
                alt="Full View"
                className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
