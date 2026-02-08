import { WaterQualityData, DataSummary, ChartData } from '../interfaces/ai-report.interface';
import { logger } from '../../../utils/logger';

class ChartGeneratorService {
  private readonly QUICKCHART_BASE_URL = 'https://quickchart.io/chart';

  /**
   * Fetch chart image and convert to base64 data URI
   */
  private async fetchChartAsBase64(url: string): Promise<string> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      return `data:image/png;base64,${base64}`;
    } catch (error: any) {
      logger.error(`Failed to fetch chart as base64: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate all charts for the report
   */
  async generateCharts(data: WaterQualityData[], summary: DataSummary): Promise<ChartData> {
    const charts: ChartData = {};
    
    try {
      logger.info(`Generating charts - hasHPI: ${summary.hasHPI}, hasMI: ${summary.hasMI}, hasWQI: ${summary.hasWQI}, districts: ${summary.districts.length}`);

      // Generate classification pie chart (always try)
      try {
        const pieUrl = this.generateClassificationPieChartURL(data, summary);
        logger.info(`Classification pie chart URL: ${pieUrl.substring(0, 80)}...`);
        charts.classificationPieChart = await this.fetchChartAsBase64(pieUrl);
        logger.info('Classification pie chart converted to base64');
      } catch (e: any) {
        logger.error('Failed to generate classification pie chart:', e.message, e.stack);
      }

      // Generate HPI vs MI comparison if both available
      if (summary.hasHPI && summary.hasMI) {
        try {
          const hpiMiUrl = this.generateHPIMIComparisonChartURL(data);
          logger.info(`HPI vs MI chart URL: ${hpiMiUrl.substring(0, 80)}...`);
          charts.hpiMiComparisonChart = await this.fetchChartAsBase64(hpiMiUrl);
          logger.info('HPI vs MI chart converted to base64');
        } catch (e: any) {
          logger.error('Failed to generate HPI vs MI chart:', e.message, e.stack);
        }
      } else {
        logger.info(`Skipping HPI vs MI chart - hasHPI: ${summary.hasHPI}, hasMI: ${summary.hasMI}`);
      }

      // Generate WQI distribution bar chart
      if (summary.hasWQI) {
        try {
          const wqiUrl = this.generateWQIDistributionChartURL(data);
          charts.wqiDistributionChart = await this.fetchChartAsBase64(wqiUrl);
          logger.info('WQI distribution chart converted to base64');
        } catch (e: any) {
          logger.error('Failed to generate WQI distribution chart:', e.message, e.stack);
        }
      }

      // Generate geographical chart
      if (summary.districts.length > 0) {
        try {
          const geoUrl = this.generateGeographicalChartURL(data, summary);
          charts.geographicalChart = await this.fetchChartAsBase64(geoUrl);
          logger.info('Geographical chart converted to base64');
        } catch (e: any) {
          logger.error('Failed to generate geographical chart:', e.message, e.stack);
        }
      }

      logger.info(`Charts object keys: ${Object.keys(charts).join(', ')}`);
      return charts;
    } catch (error: any) {
      logger.error('Fatal error generating charts:', error.message, error.stack);
      return charts;
    }
  }

  /**
   * Generate WQI Distribution Bar Chart URL
   */
  private generateWQIDistributionChartURL(data: WaterQualityData[]): string {
    // Get top 20 stations with WQI data, sorted by WQI
    const wqiData = data
      .filter(s => s.wqi !== null && s.wqi !== undefined)
      .sort((a, b) => (b.wqi || 0) - (a.wqi || 0))
      .slice(0, 20);

    const labels = wqiData.map(s => s.stationId);
    const values = wqiData.map(s => s.wqi || 0);
    const colors = values.map(v => {
      if (v > 100) return '#dc2626'; // Red (Unsuitable)
      if (v > 75) return '#ea580c'; // Orange (Very Poor)
      if (v > 50) return '#f59e0b'; // Yellow (Poor)
      if (v > 25) return '#22c55e'; // Green (Good)
      return '#16a34a'; // Dark Green (Excellent)
    });

    const chartConfig = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Water Quality Index',
          data: values,
          backgroundColor: colors,
          borderColor: colors.map(c => c + 'cc'),
          borderWidth: 1,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Top 20 Stations - WQI Distribution',
            font: { size: 16, weight: 'bold' }
          },
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'WQI Value'
            }
          },
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 45
            }
          }
        }
      }
    };

    return this.generateChartURL(chartConfig, 800, 400);
  }

  /**
   * Generate Classification Pie Chart URL
   */
  private generateClassificationPieChartURL(data: WaterQualityData[], summary: DataSummary): string {
    const classifications: { [key: string]: number } = {};

    // Count classifications
    data.forEach(station => {
      let classification = 'Unknown';
      
      if (summary.hasWQI && station.wqiClassification) {
        classification = station.wqiClassification;
      } else if (summary.hasHPI && station.hpiClassification) {
        classification = station.hpiClassification;
      } else if (summary.hasMI && station.miClassification) {
        classification = station.miClassification;
      }

      classifications[classification] = (classifications[classification] || 0) + 1;
    });

    const classLabels = Object.keys(classifications);
    const classValues = Object.values(classifications);
    const classColors = classLabels.map(label => {
      const l = label.toLowerCase();
      if (l.includes('unsuitable') || l.includes('critical') || l.includes('high')) return '#dc2626';
      if (l.includes('very poor') || l.includes('seriously')) return '#ea580c';
      if (l.includes('poor') || l.includes('medium') || l.includes('strongly')) return '#f59e0b';
      if (l.includes('moderate') || l.includes('affected')) return '#fbbf24';
      if (l.includes('good') || l.includes('low') || l.includes('slight')) return '#22c55e';
      if (l.includes('excellent') || l.includes('pure')) return '#16a34a';
      return '#94a3b8';
    });

    const chartConfig = {
      type: 'doughnut',
      data: {
        labels: classLabels,
        datasets: [{
          data: classValues,
          backgroundColor: classColors,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Water Quality Classification Distribution',
            font: { size: 16, weight: 'bold' }
          },
          legend: {
            position: 'right'
          }
        }
      }
    };

    return this.generateChartURL(chartConfig, 600, 400);
  }

  /**
   * Generate HPI vs MI Comparison Chart URL
   */
  private generateHPIMIComparisonChartURL(data: WaterQualityData[]): string {
    // Get top 15 stations with both HPI and MI data
    const comparisonData = data
      .filter(s => s.hpi !== null && s.mi !== null)
      .sort((a, b) => ((b.hpi || 0) + (b.mi || 0) * 30) - ((a.hpi || 0) + (a.mi || 0) * 30))
      .slice(0, 15);

    const stationLabels = comparisonData.map(s => s.stationId);
    const hpiValues = comparisonData.map(s => s.hpi || 0);
    const miValues = comparisonData.map(s => (s.mi || 0) * 50); // Scale MI to be visible alongside HPI

    const chartConfig = {
      type: 'bar',
      data: {
        labels: stationLabels,
        datasets: [
          {
            label: 'HPI',
            data: hpiValues,
            backgroundColor: '#3b82f6',
            borderColor: '#2563eb',
            borderWidth: 1
          },
          {
            label: 'MI (x50)',
            data: miValues,
            backgroundColor: '#f59e0b',
            borderColor: '#d97706',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'HPI vs MI Comparison (Top 15 Stations)',
            font: { size: 16, weight: 'bold' }
          },
          legend: {
            display: true,
            position: 'top'
          }
        },
        scales: {
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 45
            }
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Index Value'
            }
          }
        }
      }
    };

    return this.generateChartURL(chartConfig, 800, 400);
  }

  /**
   * Generate Geographical Chart URL
   */
  private generateGeographicalChartURL(data: WaterQualityData[], summary: DataSummary): string {
    // Aggregate data by district
    const districtData: { [key: string]: { count: number; avgPollution: number } } = {};

    data.forEach(station => {
      const district = station.district || 'Unknown';
      if (!districtData[district]) {
        districtData[district] = { count: 0, avgPollution: 0 };
      }
      
      districtData[district].count += 1;
      
      // Calculate average pollution score
      let pollutionScore = 0;
      let scoreCount = 0;
      
      if (station.hpi) {
        pollutionScore += station.hpi;
        scoreCount += 1;
      }
      if (station.mi) {
        pollutionScore += station.mi * 30;
        scoreCount += 1;
      }
      if (station.wqi) {
        pollutionScore += station.wqi;
        scoreCount += 1;
      }
      
      if (scoreCount > 0) {
        districtData[district].avgPollution += pollutionScore / scoreCount;
      }
    });

    // Calculate averages and sort
    const districts = Object.keys(districtData)
      .map(district => ({
        name: district,
        avgPollution: districtData[district].avgPollution / districtData[district].count,
        count: districtData[district].count
      }))
      .sort((a, b) => b.avgPollution - a.avgPollution)
      .slice(0, 10);

    const labels = districts.map(d => `${d.name} (${d.count})`);
    const values = districts.map(d => d.avgPollution);
    const colors = values.map(v => {
      if (v > 100) return '#dc2626';
      if (v > 75) return '#ea580c';
      if (v > 50) return '#f59e0b';
      if (v > 25) return '#22c55e';
      return '#16a34a';
    });

    const chartConfig = {
      type: 'horizontalBar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Average Pollution Score',
          data: values,
          backgroundColor: colors,
          borderColor: colors.map(c => c + 'cc'),
          borderWidth: 1,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Top 10 Districts - Average Pollution Levels',
            font: { size: 16, weight: 'bold' }
          },
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Average Pollution Score'
            }
          }
        }
      }
    };

    return this.generateChartURL(chartConfig, 700, 400);
  }

  /**
   * Generate QuickChart URL
   */
  private generateChartURL(chartConfig: any, width: number = 600, height: number = 400): string {
    const encodedConfig = encodeURIComponent(JSON.stringify(chartConfig));
    return `${this.QUICKCHART_BASE_URL}?width=${width}&height=${height}&chart=${encodedConfig}`;
  }
}

export default new ChartGeneratorService();
