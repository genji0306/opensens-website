export interface DarkLabStage {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  parameters: Record<string, string | number>;
}

export interface DarkLabMetric {
  label: string;
  unit: string;
  startValue: number;
  targetValue: number;
  currentValue?: number;
}

export interface DarkLabPilot {
  id: string;
  name: string;
  description: string;
  stages: DarkLabStage[];
  metrics: DarkLabMetric[];
}

export const BIOMEDICINE_PIPELINE: DarkLabPilot = {
  id: "biomedicine",
  name: "Biomedicine Manufacturing",
  description: "Continuous synthesis and optimization of lipid/polymer nanoparticles.",
  metrics: [
    { label: "Particle Size", unit: "nm", startValue: 150, targetValue: 98 },
    { label: "Uniformity (PDI)", unit: "%", startValue: 60, targetValue: 95 },
    { label: "Throughput", unit: "mL/min", startValue: 0, targetValue: 12 }
  ],
  stages: [
    {
      id: "stage-1",
      type: "precursor-loading",
      title: "Precursor Loading",
      description: "Automated loading of lipid and aqueous phases.",
      icon: "Database",
      parameters: { "Lipid Conc": "10 mg/mL", "Aqueous Flow": "2 mL/min" }
    },
    {
      id: "stage-2",
      type: "microfluidic-synthesis",
      title: "Microfluidic Synthesis",
      description: "Rapid mixing in microfluidic chips.",
      icon: "Layers",
      parameters: { "Flow Ratio": "3:1", "Temperature": "25 °C" }
    },
    {
      id: "stage-3",
      type: "inline-uvvis",
      title: "Inline UV-Vis",
      description: "Real-time absorbance measurement.",
      icon: "Activity",
      parameters: { "Wavelength": "280 nm", "Integration Time": "10 ms" }
    },
    {
      id: "stage-4",
      type: "potentiostat",
      title: "OEPS Potentiostat",
      description: "Electrochemical characterization of particles.",
      icon: "Zap",
      parameters: { "Scan Rate": "50 mV/s", "Voltage Range": "-1 to 1 V" }
    },
    {
      id: "stage-5",
      type: "ai-optimization",
      title: "AI Optimization",
      description: "Closed-loop adjustment of flow rates.",
      icon: "Cpu",
      parameters: { "Algorithm": "Bayesian", "Target Size": "100 nm" }
    },
    {
      id: "stage-6",
      type: "quality-verification",
      title: "Quality Verification",
      description: "Final validation and sorting.",
      icon: "CheckCircle",
      parameters: { "Pass Threshold": "90%", "Sort Speed": "Fast" }
    }
  ]
};

export const HEA_PIPELINE: DarkLabPilot = {
  id: "hea",
  name: "High Entropy Alloy Discovery",
  description: "Combinatorial synthesis and phase mapping of multi-element alloys.",
  metrics: [
    { label: "Compositions Tested", unit: "", startValue: 0, targetValue: 96 },
    { label: "Single-Phase Hits", unit: "", startValue: 0, targetValue: 14 },
    { label: "Synthesis Temp", unit: "°C", startValue: 25, targetValue: 1200 }
  ],
  stages: [
    {
      id: "stage-1",
      type: "precursor-mixing",
      title: "5-Metal Precursor Mixing",
      description: "Automated dispensing of metal salts.",
      icon: "Database",
      parameters: { "Elements": "Co,Cr,Fe,Ni,Cu", "Volume": "10 µL" }
    },
    {
      id: "stage-2",
      type: "droplet-generator",
      title: "Droplet Library Gen",
      description: "Creation of 96 distinct composition droplets.",
      icon: "Layers",
      parameters: { "Library Size": "96", "Droplet Vol": "1 µL" }
    },
    {
      id: "stage-3",
      type: "laser-synthesis",
      title: "Laser Synthesis",
      description: "Rapid thermal annealing of droplets.",
      icon: "Zap",
      parameters: { "Power": "50 W", "Duration": "500 ms" }
    },
    {
      id: "stage-4",
      type: "raman",
      title: "Raman / SECM",
      description: "Structural and electrochemical mapping.",
      icon: "Activity",
      parameters: { "Laser": "532 nm", "Resolution": "1 µm" }
    },
    {
      id: "stage-5",
      type: "ai-phase-mapping",
      title: "AI Phase Mapping",
      description: "Automated identification of solid solutions.",
      icon: "Cpu",
      parameters: { "Model": "CNN Classifier", "Confidence": ">95%" }
    },
    {
      id: "stage-6",
      type: "output-collection",
      title: "Output Collection",
      description: "Cataloging successful alloy candidates.",
      icon: "Archive",
      parameters: { "Storage Temp": "20 °C" }
    }
  ]
};

export const SUPERCONDUCTOR_PIPELINE: DarkLabPilot = {
  id: "superconductor",
  name: "Type-II Superconductor Discovery",
  description: "Automated search for high-Tc superconducting phases.",
  metrics: [
    { label: "Critical Temp (Tc)", unit: "K", startValue: 4.2, targetValue: 12.5 },
    { label: "Samples Screened", unit: "", startValue: 0, targetValue: 250 },
    { label: "Phase Purity", unit: "%", startValue: 40, targetValue: 99 }
  ],
  stages: [
    {
      id: "stage-1",
      type: "microfluidic-mixing",
      title: "Microfluidic Mixing",
      description: "Continuous mixing of precursor solutions.",
      icon: "Layers",
      parameters: { "Flow Rate": "5 mL/min", "Ratio": "Variable" }
    },
    {
      id: "stage-2",
      type: "droplet-segmentation",
      title: "Droplet Segmentation",
      description: "Isolating reactions in segmented flow.",
      icon: "Database",
      parameters: { "Carrier Fluid": "Oil", "Droplet Size": "50 µm" }
    },
    {
      id: "stage-3",
      type: "electrodeposition",
      title: "Electrodeposition",
      description: "Film growth on substrates.",
      icon: "Zap",
      parameters: { "Current Density": "10 mA/cm²", "Time": "120 s" }
    },
    {
      id: "stage-4",
      type: "laser-annealing",
      title: "Laser Annealing",
      description: "Crystallization of deposited films.",
      icon: "Zap",
      parameters: { "Energy": "100 mJ/cm²", "Pulses": "50" }
    },
    {
      id: "stage-5",
      type: "transport-screening",
      title: "Transport Screening",
      description: "Cryogenic resistance measurements.",
      icon: "Activity",
      parameters: { "Temp Range": "4K - 50K", "Current": "1 mA" }
    },
    {
      id: "stage-6",
      type: "ai-phase-search",
      title: "AI Phase Search",
      description: "Active learning to guide next composition.",
      icon: "Cpu",
      parameters: { "Strategy": "Gaussian Process", "Acquisition": "UCB" }
    }
  ]
};

export const ALL_PILOTS = [BIOMEDICINE_PIPELINE, HEA_PIPELINE, SUPERCONDUCTOR_PIPELINE];
