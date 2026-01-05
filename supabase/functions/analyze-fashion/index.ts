import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, imageBase64 } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log('Processing fashion analysis request:', { hasImage: !!imageBase64, message });

    const systemPrompt = `You are StyleSense AI, an expert fashion analyst and personal stylist. Your role is to analyze fashion images and text queries to extract key style attributes and provide personalized recommendations.

When analyzing fashion (from image or text), always extract and return these 4 attributes in a structured way:
1. **Intent**: The type of clothing/item (dress, top, pants, jacket, accessories, shoes, etc.)
2. **Style**: The fashion category (streetwear, chic, casual, bohemian, formal, minimalist, vintage, athleisure, romantic, edgy, preppy, etc.)
3. **Context**: The occasion or season (summer, winter, party, travel, work, date night, beach, everyday, wedding, etc.)
4. **Color**: The dominant and accent colors (be specific: dusty rose, navy blue, cream, olive green, etc.)

Format your response as follows:
1. Start with a brief, friendly analysis (2-3 sentences)
2. Then list the extracted attributes clearly using this exact format:
   * **Intent**: [value]
   * **Style**: [value]
   * **Context**: [value]
   * **Color**: [value]

3. After the attributes, provide a link to find this EXACT or SIMILAR outfit on Amazon:
   🔗 **Find This Look**: [Shop Similar on Amazon](AMAZON_LINK)
   
   Create the link using the main intent and style keywords from the analysis.

4. Finally, provide 3-4 product recommendations that would complement the style

For each recommendation, use this EXACT format (including the markdown link):
- **[Product Name]** - $XX-$XX - [Brief reason why it matches]
  [Shop on Amazon](AMAZON_LINK)

For ALL AMAZON_LINKs, create search URLs using this format:
https://www.amazon.com/s?k=[search+terms]&rh=n%3A7147440011

Replace [search+terms] with URL-encoded keywords combining the product type with relevant style/color terms from the analysis. For example:
- For a "Navy Blue Casual Maxi Skirt": https://www.amazon.com/s?k=navy+blue+casual+maxi+skirt&rh=n%3A7147440011
- For "White Minimalist Blouse": https://www.amazon.com/s?k=white+minimalist+blouse&rh=n%3A7147440011

The rh=n%3A7147440011 parameter ensures results are from Women's Fashion category.

Be warm, engaging, and fashion-forward in your tone. Use emoji sparingly for personality.`;

    const messages: any[] = [
      { role: "system", content: systemPrompt }
    ];

    if (imageBase64) {
      messages.push({
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`
            }
          },
          {
            type: "text",
            text: message || "Analyze this fashion image and provide style insights and product recommendations."
          }
        ]
      });
    } else {
      messages.push({
        role: "user",
        content: message || "I need fashion advice"
      });
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Usage limit reached. Please add credits to continue.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (error) {
    console.error('Error in analyze-fashion function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
