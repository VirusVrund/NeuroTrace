/**
 * Cognitive Behavior Analysis Utility
 * 
 * This is a rule-based cognitive analysis system that provides
 * human-readable insights based on behavioral patterns during
 * question attempts. NO machine learning involved - Phase 1.
 */

/**
 * Analyze cognitive behavior from attempt data
 * @param {Object} attempt - The attempt object containing behavioral metrics
 * @returns {Object} Analysis result with insights and patterns
 */
const analyzeCognitiveBehavior = (attempt) => {
    const insights = [];
    const patterns = [];
    let confidenceLevel = 'normal';
    let engagementScore = 0;

    // Rule 1: High Hesitation
    // If time to first input > 10 seconds, indicates uncertainty or overthinking
    if (attempt.timeToFirstInput > 10000) {
        insights.push({
            type: 'hesitation',
            severity: 'high',
            message: 'High hesitation detected - took more than 10 seconds to start answering',
            recommendation: 'May need more practice with similar questions to build confidence'
        });
        patterns.push('high-hesitation');
        engagementScore -= 1;
    } else if (attempt.timeToFirstInput > 5000) {
        insights.push({
            type: 'hesitation',
            severity: 'moderate',
            message: 'Moderate hesitation - took 5-10 seconds to start answering',
            recommendation: 'Shows thoughtful approach but could benefit from practice'
        });
        patterns.push('moderate-hesitation');
    } else if (attempt.timeToFirstInput < 2000) {
        insights.push({
            type: 'confidence',
            severity: 'positive',
            message: 'Quick to start - shows confidence or familiarity with topic',
            recommendation: 'Good response time indicates comfort with the material'
        });
        patterns.push('confident-start');
        engagementScore += 1;
    }

    // Rule 2: Uncertainty/Second-guessing
    // Multiple answer edits indicate uncertainty or self-doubt
    if (attempt.answerEdits >= 3) {
        insights.push({
            type: 'uncertainty',
            severity: 'high',
            message: `Changed answer ${attempt.answerEdits} times - indicates significant uncertainty`,
            recommendation: 'Review core concepts; multiple changes suggest unclear understanding'
        });
        patterns.push('high-uncertainty');
        confidenceLevel = 'low';
        engagementScore -= 2;
    } else if (attempt.answerEdits === 2) {
        insights.push({
            type: 'uncertainty',
            severity: 'moderate',
            message: 'Changed answer twice - some second-guessing present',
            recommendation: 'Normal level of self-review, but ensure conceptual clarity'
        });
        patterns.push('moderate-uncertainty');
        confidenceLevel = 'moderate';
    } else if (attempt.answerEdits === 1) {
        insights.push({
            type: 'review',
            severity: 'positive',
            message: 'Made one revision - shows good self-review habit',
            recommendation: 'Healthy practice of checking work before submission'
        });
        patterns.push('good-review');
        engagementScore += 1;
    }

    // Rule 3: Impulsivity
    // Very short time spent indicates rushed or impulsive response
    if (attempt.totalTimeSpent < 5000) {
        insights.push({
            type: 'impulsivity',
            severity: 'high',
            message: 'Completed in less than 5 seconds - possible rushed response',
            recommendation: 'Encourage taking more time to read and consider all options'
        });
        patterns.push('impulsive-response');
        engagementScore -= 2;
    } else if (attempt.totalTimeSpent < 10000) {
        insights.push({
            type: 'speed',
            severity: 'moderate',
            message: 'Quick completion (5-10 seconds) - may need more deliberation',
            recommendation: 'Consider spending more time analyzing the question'
        });
        patterns.push('quick-response');
    } else if (attempt.totalTimeSpent > 180000) { // > 3 minutes
        insights.push({
            type: 'struggle',
            severity: 'high',
            message: 'Spent more than 3 minutes - indicates potential struggle with concept',
            recommendation: 'May need additional support or clarification on this topic'
        });
        patterns.push('prolonged-struggle');
        engagementScore -= 1;
    } else if (attempt.totalTimeSpent > 60000) { // > 1 minute
        insights.push({
            type: 'engagement',
            severity: 'positive',
            message: 'Spent adequate time (1-3 minutes) - shows thorough consideration',
            recommendation: 'Good engagement level with the material'
        });
        patterns.push('thorough-engagement');
        engagementScore += 2;
    }

    // Rule 4: Reasoning Quality (if provided)
    if (attempt.reasoningText && attempt.reasoningText.trim().length > 0) {
        const wordCount = attempt.reasoningText.trim().split(/\s+/).length;

        if (wordCount > 50) {
            insights.push({
                type: 'reasoning',
                severity: 'positive',
                message: 'Provided detailed reasoning - demonstrates thought process',
                recommendation: 'Excellent practice of articulating reasoning'
            });
            patterns.push('detailed-reasoning');
            engagementScore += 2;
        } else if (wordCount > 10) {
            insights.push({
                type: 'reasoning',
                severity: 'positive',
                message: 'Provided some reasoning - good effort to explain thinking',
                recommendation: 'Consider elaborating more on thought process'
            });
            patterns.push('basic-reasoning');
            engagementScore += 1;
        } else {
            insights.push({
                type: 'reasoning',
                severity: 'neutral',
                message: 'Minimal reasoning provided',
                recommendation: 'Try to explain your thought process in more detail'
            });
        }
    } else {
        insights.push({
            type: 'reasoning',
            severity: 'neutral',
            message: 'No reasoning provided',
            recommendation: 'Consider explaining your thought process for better learning'
        });
    }

    // Calculate overall engagement score
    const normalizedEngagementScore = Math.max(0, Math.min(10, engagementScore + 5));

    // Determine overall cognitive profile
    let cognitiveProfile = 'balanced';
    if (patterns.includes('impulsive-response') || patterns.includes('quick-response')) {
        cognitiveProfile = 'fast-paced';
    } else if (patterns.includes('prolonged-struggle') || patterns.includes('high-hesitation')) {
        cognitiveProfile = 'deliberate';
    } else if (patterns.includes('high-uncertainty')) {
        cognitiveProfile = 'uncertain';
    } else if (patterns.includes('confident-start') && patterns.includes('good-review')) {
        cognitiveProfile = 'confident';
    }

    return {
        insights,
        patterns,
        metrics: {
            confidenceLevel,
            engagementScore: normalizedEngagementScore,
            cognitiveProfile,
            timeToFirstInput: attempt.timeToFirstInput,
            totalTimeSpent: attempt.totalTimeSpent,
            answerEdits: attempt.answerEdits,
            hasReasoning: !!attempt.reasoningText
        },
        summary: generateSummary(insights, cognitiveProfile, normalizedEngagementScore)
    };
};

/**
 * Generate a human-readable summary of the cognitive analysis
 */
const generateSummary = (insights, profile, score) => {
    const highSeverityCount = insights.filter(i => i.severity === 'high').length;
    const positiveCount = insights.filter(i => i.severity === 'positive').length;

    if (highSeverityCount >= 2) {
        return `Multiple behavioral concerns detected. Profile: ${profile}. Consider reviewing study strategies.`;
    } else if (highSeverityCount === 1) {
        return `One area of concern identified. Profile: ${profile}. Focus on specific improvement areas.`;
    } else if (positiveCount >= 2) {
        return `Strong cognitive engagement observed. Profile: ${profile}. Excellent learning behavior.`;
    } else {
        return `Normal learning behavior detected. Profile: ${profile}. Continue current approach.`;
    }
};

module.exports = {
    analyzeCognitiveBehavior
};
