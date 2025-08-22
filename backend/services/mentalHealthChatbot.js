class MentalHealthChatbot {
  constructor() {
    this.responses = {
      // Greeting patterns
      greeting: [
        "Hello! I'm here to support you. How are you feeling today?",
        "Hi there! I'm glad you reached out. What's on your mind?",
        "Welcome! I'm here to listen and help. How can I support you today?",
        "Hello! It's good to see you. What would you like to talk about?"
      ],

      // Anxiety-related responses
      anxiety: [
        "I understand you're feeling anxious. That's completely normal and you're not alone. Try taking slow, deep breaths - in for 4 counts, hold for 4, out for 4. Would you like to talk about what's causing these feelings?",
        "Anxiety can feel overwhelming, but remember that this feeling will pass. Ground yourself by naming 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste. What triggered these anxious thoughts?",
        "It's brave of you to acknowledge your anxiety. Consider trying progressive muscle relaxation - tense and release each muscle group starting from your toes. What specific situations make you feel most anxious?"
      ],

      // Depression-related responses
      depression: [
        "I hear that you're going through a difficult time. Depression can make everything feel heavy, but reaching out shows incredible strength. Even small steps matter - have you been able to do any self-care activities today?",
        "Thank you for sharing this with me. Depression affects many people, and it's important to know that help is available. Sometimes just getting through the day is an achievement. What usually brings you even a small moment of comfort?",
        "Your feelings are valid, and it's okay to not be okay. Depression can make it hard to see hope, but you've taken a positive step by talking about it. Have you been able to connect with friends, family, or a mental health professional?"
      ],

      // Stress-related responses
      stress: [
        "Stress can feel overwhelming, but you're taking the right step by acknowledging it. Let's break this down - what's the main source of your stress right now? Sometimes organizing our thoughts can help us feel more in control.",
        "I understand you're feeling stressed. Remember that stress is your body's way of responding to challenges. Try the 4-7-8 breathing technique: breathe in for 4, hold for 7, exhale for 8. What's been weighing on your mind lately?",
        "Stress affects everyone differently. It might help to write down your concerns and categorize them into 'things I can control' and 'things I cannot control'. What aspect of your current situation feels most manageable to address first?"
      ],

      // Frustration-specific responses
      frustration: [
        "It sounds like you're experiencing frustration over things that normally wouldn't bother you as much. This is actually quite common and often indicates that your stress levels are elevated overall. When we're already carrying emotional load, small things can feel like the 'last straw.' Have you noticed any patterns in when this happens most?",
        "Getting easily frustrated with small things often means your emotional reserves are running low. It's like having a shorter fuse when you're already dealing with underlying stress. Some helpful strategies include: taking a 5-minute break when you feel frustration rising, practicing the 'STOP' technique (Stop, Take a breath, Observe, Proceed mindfully), and addressing any underlying stressors. What small things have been triggering you most recently?",
        "That feeling of getting upset over minor things is your mind's way of telling you that you might be overwhelmed or stressed about bigger issues. It's completely normal and shows self-awareness that you've recognized this pattern. Consider: Are you getting enough rest? Are there larger stressors in your life right now? Sometimes addressing the root cause helps with the smaller irritations."
      ],

      // Overwhelmed responses
      overwhelmed: [
        "Feeling overwhelmed is your mind's way of saying 'this is too much right now,' and that's a valid signal to pay attention to. Let's try to break things down into smaller, manageable pieces. What feels like the most urgent thing you're dealing with right now?",
        "When everything feels like too much, it can help to use the 'brain dump' technique - write down everything that's on your mind, then prioritize just 2-3 items for today. You don't have to handle everything at once. What would feel like a small win for you today?",
        "Being overwhelmed often means we're trying to process too many things simultaneously. Try the 5-4-3-2-1 grounding technique: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This can help bring you back to the present moment."
      ],

      // Sleep-related responses
      sleep: [
        "Sleep difficulties often reflect what's happening in our emotional lives. Racing thoughts, stress, or anxiety can make it hard to wind down. Have you noticed any patterns in your sleep troubles - do they coincide with stressful periods or particular worries?",
        "Good sleep is crucial for emotional regulation and mental health. Some strategies that might help: creating a wind-down routine 1 hour before bed, keeping a 'worry journal' to write down concerns before sleep, and avoiding screens 30 minutes before bedtime. What does your current bedtime routine look like?",
        "Sleep and mental health are deeply connected. Poor sleep can worsen anxiety and depression, while emotional distress can disrupt sleep. If this has been ongoing, it might be worth speaking with a healthcare provider. In the meantime, try progressive muscle relaxation or guided sleep meditations."
      ],

      // Work-related responses
      work: [
        "Work-related stress is incredibly common and can significantly impact our overall well-being. It sounds like your workplace situation is affecting you. Are there specific aspects of work that are most challenging - workload, relationships, or something else?",
        "Workplace stress can spill over into all areas of our lives. It's important to set boundaries where possible and find healthy ways to decompress after work. Have you been able to talk to anyone about what you're experiencing at work?",
        "Work challenges can feel especially overwhelming because we spend so much of our time there. Consider what aspects are within your control and what support systems you have available. Sometimes talking to HR, a trusted colleague, or a supervisor can help address specific issues."
      ],

      // Relationship responses
      relationship: [
        "Relationship difficulties can be some of the most emotionally challenging experiences we face. It takes courage to acknowledge when relationships aren't going well. What aspect of this relationship situation feels most difficult for you right now?",
        "Conflicts in relationships are normal, but they can still be very painful. Healthy communication, setting boundaries, and sometimes seeking outside perspective can be helpful. Are you feeling heard and respected in this relationship?",
        "Relationship stress affects our overall mental health significantly. Whether it's family, friends, or romantic relationships, these connections deeply impact how we feel. Have you been able to express your feelings and needs clearly in this situation?"
      ],

      // Loneliness responses
      loneliness: [
        "Feeling lonely can be really painful, and I want you to know that your feelings matter. Even though it might not feel like it right now, you're not truly alone - there are people who care about you. Have you been able to reach out to anyone recently?",
        "Loneliness is more common than you might think, especially in today's world. It takes courage to admit these feelings. Sometimes connecting with others through shared interests or volunteering can help. What activities used to bring you joy?",
        "I'm sorry you're feeling lonely. Remember that loneliness is a feeling, not a permanent state. Consider joining online communities, taking a class, or even just going for a walk where you might encounter others. What small step toward connection feels possible today?"
      ],

      // Coping strategies
      coping: [
        "Here are some healthy coping strategies you might try: deep breathing exercises, going for a walk, journaling your thoughts, listening to calming music, or practicing mindfulness. Which of these resonates with you?",
        "Coping with difficult emotions takes practice. Consider creating a 'self-care toolkit' with activities that help you feel better - this might include calling a friend, taking a warm bath, or doing gentle stretches. What has helped you feel better in the past?",
        "Everyone needs different coping strategies. Some find physical activity helpful, others prefer creative outlets like drawing or writing. Some benefit from talking to others, while some need quiet time alone. What feels right for you in this moment?"
      ],

      // Encouragement and support
      encouragement: [
        "You're stronger than you realize, and taking the time to check in with your mental health shows real wisdom and self-awareness. Every small step forward matters.",
        "It's okay to have difficult days - they don't define you or your future. You've overcome challenges before, and you have the strength to get through this too.",
        "Remember to be patient and kind with yourself. Healing and growth take time, and it's okay to take things one day at a time. You're doing better than you think.",
        "Your mental health matters, and so do you. It's brave to seek support and work on understanding your feelings. Keep taking care of yourself."
      ],

      // Crisis support
      crisis: [
        "I'm concerned about what you're sharing. If you're having thoughts of hurting yourself or others, please reach out for immediate help: National Suicide Prevention Lifeline: 988, Crisis Text Line: Text HOME to 741741, or go to your nearest emergency room. You matter, and help is available.",
        "Your safety is the most important thing right now. Please consider contacting a mental health professional, trusted friend, family member, or crisis helpline immediately. You don't have to go through this alone."
      ],

      // Default supportive responses
      default: [
        "Thank you for sharing that with me. It sounds like you're dealing with something important. Can you tell me more about how you're feeling?",
        "I'm here to listen and support you. Your feelings and experiences are valid. What would be most helpful for you to talk about right now?",
        "It takes courage to reach out and talk about what you're going through. I'm glad you're here. How can I best support you today?",
        "I hear you, and I want you to know that your feelings matter. Sometimes just talking about what we're experiencing can be helpful. What's been on your mind lately?"
      ],

      // Self-care suggestions
      selfcare: [
        "Self-care isn't selfish - it's necessary. This might include getting enough sleep, eating nourishing foods, staying hydrated, moving your body gently, or doing something creative. What feels manageable for you today?",
        "Taking care of yourself can start small: taking three deep breaths, drinking a glass of water, stepping outside for fresh air, or listening to a favorite song. What's one small thing you could do for yourself right now?",
        "Self-care looks different for everyone. It might be setting boundaries, saying no to extra commitments, asking for help, or simply giving yourself permission to rest. What does self-care mean to you?"
      ]
    };

    this.patterns = {
      greeting: /\b(hello|hi|hey|good morning|good afternoon|good evening|start|begin)\b/i,
      anxiety: /\b(anxious|anxiety|worried|panic|nervous|scared|fear|overwhelmed)\b/i,
      depression: /\b(depressed|depression|sad|hopeless|empty|worthless|down|low|blue)\b/i,
      stress: /\b(stressed|stress|pressure|busy|exhausted|tired)\b/i,
      frustration: /\b(frustrated|frustrating|irritated|annoyed|getting upset|small things|easily upset|short temper|impatient)\b/i,
      loneliness: /\b(lonely|alone|isolated|disconnected|nobody|no one|friendless)\b/i,
      coping: /\b(cope|coping|help|strategies|what to do|how to deal|manage)\b/i,
      selfcare: /\b(self care|self-care|take care|care for myself|wellness|health)\b/i,
      crisis: /\b(suicide|kill myself|end it all|hurt myself|hurting myself|die|death|can't go on|want to die|thoughts of hurting)\b/i,
      encouragement: /\b(encourage|support|hope|strength|better|improve|positive)\b/i,
      overwhelmed: /\b(overwhelmed|too much|can't handle|everything at once|drowning)\b/i,
      sleep: /\b(sleep|sleeping|insomnia|can't sleep|tired|exhausted|rest)\b/i,
      work: /\b(work|job|workplace|boss|colleague|deadline|career|office)\b/i,
      relationship: /\b(relationship|partner|friend|family|conflict|argument|breakup)\b/i
    };
  }

  generateResponse(userMessage) {
    const message = userMessage.toLowerCase().trim();

    // Check for crisis keywords first (highest priority)
    if (this.patterns.crisis.test(message)) {
      return this.getRandomResponse('crisis');
    }

    // Enhanced pattern matching with priority and context
    const matchedCategories = [];

    // Check all patterns and collect matches
    for (const [category, pattern] of Object.entries(this.patterns)) {
      if (pattern.test(message)) {
        matchedCategories.push(category);
      }
    }

    // If multiple matches, prioritize based on specificity and context
    if (matchedCategories.length > 0) {
      const prioritizedCategory = this.prioritizeCategory(matchedCategories, message);
      const response = this.getContextualResponse(prioritizedCategory, message);
      return response;
    }

    // If no pattern matches, return a default supportive response
    return this.getRandomResponse('default');
  }

  prioritizeCategory(categories, message) {
    // Priority order for overlapping categories
    const priorityOrder = [
      'crisis', 'frustration', 'overwhelmed', 'anxiety', 'depression',
      'stress', 'sleep', 'work', 'relationship', 'loneliness',
      'coping', 'selfcare', 'encouragement', 'greeting'
    ];

    // Return the highest priority category that matched
    for (const priority of priorityOrder) {
      if (categories.includes(priority)) {
        return priority;
      }
    }

    return categories[0]; // fallback
  }

  getContextualResponse(category, message) {
    const baseResponse = this.getRandomResponse(category);

    // Add contextual elements based on message content
    let contextualAddition = '';

    // Add specific context based on keywords in the message
    if (message.includes('work') || message.includes('job')) {
      contextualAddition = ' Work-related stress is particularly challenging because it affects so much of our daily life.';
    } else if (message.includes('small things') || message.includes('little things')) {
      contextualAddition = ' When small things feel big, it often means we\'re carrying a heavier emotional load than usual.';
    } else if (message.includes('easily') || message.includes('quickly')) {
      contextualAddition = ' The fact that you\'re noticing these patterns shows great self-awareness.';
    } else if (message.includes('family') || message.includes('relationship')) {
      contextualAddition = ' Relationship dynamics can significantly impact our emotional well-being.';
    }

    return baseResponse + contextualAddition;
  }

  getRandomResponse(category) {
    const responses = this.responses[category] || this.responses.default;
    const randomIndex = Math.floor(Math.random() * responses.length);
    return responses[randomIndex];
  }

  // Method to get contextual follow-up questions
  getFollowUpQuestion(category, message = '') {
    const followUps = {
      anxiety: [
        "What situations tend to trigger your anxiety the most?",
        "Have you tried any breathing exercises or grounding techniques before?",
        "Is there a particular time of day when you feel most anxious?",
        "What physical sensations do you notice when anxiety starts to build?"
      ],
      depression: [
        "What activities used to bring you joy?",
        "Have you been able to maintain your daily routines?",
        "Is there someone in your life you feel comfortable talking to?",
        "How long have you been feeling this way?"
      ],
      stress: [
        "What's the biggest source of stress in your life right now?",
        "How has this stress been affecting your sleep and eating habits?",
        "What would need to change for you to feel less stressed?",
        "Are there any stress management techniques you've tried before?"
      ],
      frustration: [
        "Can you think of what might be contributing to your overall stress level?",
        "Have you noticed if this happens more at certain times of day or in specific situations?",
        "What usually helps you feel more patient and centered?",
        "Are there bigger stressors in your life that might be affecting your tolerance?"
      ],
      overwhelmed: [
        "What feels like the most pressing thing on your mind right now?",
        "If you could only focus on one thing today, what would it be?",
        "What support systems do you have available to you?",
        "Have you been able to take any breaks or time for yourself lately?"
      ],
      sleep: [
        "What does your bedtime routine currently look like?",
        "Are there particular thoughts or worries that keep you awake?",
        "How long have you been experiencing sleep difficulties?",
        "What time do you usually try to go to bed and wake up?"
      ],
      work: [
        "What aspect of work feels most challenging right now?",
        "Do you feel you have support from colleagues or supervisors?",
        "How is work stress affecting other areas of your life?",
        "Are there any boundaries you could set to protect your well-being?"
      ],
      relationship: [
        "How long has this relationship situation been affecting you?",
        "Do you feel safe and respected in this relationship?",
        "Have you been able to communicate your needs clearly?",
        "What kind of support would be most helpful for you right now?"
      ],
      loneliness: [
        "When do you feel most lonely?",
        "What kinds of connections are you looking for?",
        "Have you considered joining any groups or activities?",
        "What has helped you feel connected to others in the past?"
      ]
    };

    const questions = followUps[category];
    if (questions) {
      // Try to pick a contextually relevant question based on the message
      let relevantQuestions = questions;

      if (message.includes('work') || message.includes('job')) {
        relevantQuestions = followUps.work || questions;
      } else if (message.includes('sleep') || message.includes('tired')) {
        relevantQuestions = followUps.sleep || questions;
      }

      const randomIndex = Math.floor(Math.random() * relevantQuestions.length);
      return relevantQuestions[randomIndex];
    }
    return null;
  }
}

module.exports = MentalHealthChatbot;
