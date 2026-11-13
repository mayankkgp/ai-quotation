import attributesData from '../data/attributes.json';

/**
 * Utility function to pick a random item from an array
 */
function getRandomItem(arr) {
  if (!arr || !Array.isArray(arr) || arr.length === 0) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Utility to format currency prices in INR (₹)
 */
function formatPrice(basePrice, unit) {
  return `₹${basePrice}/${unit || 'm'}`;
}

/**
 * Utility to format quantity values
 */
function formatQuantity(qty, unit) {
  if (typeof qty === 'number') {
    return `${qty.toLocaleString()} ${unit || 'm'}`;
  }
  return `${qty} ${unit || 'm'}`;
}

/**
 * Generates Stock Fabric Cards based on attributes.json data
 */
function generateStockCards(count, quoteId) {
  const cards = [];
  for (let i = 0; i < count; i++) {
    const unit = getRandomItem(attributesData.unitOfMeasurement) || 'm';
    const price = getRandomItem(attributesData.priceBase) || 180;
    const qty = getRandomItem(attributesData.availableQuantity) || 2500;
    const structure = getRandomItem(attributesData.structure) || 'Poplin';
    const content = getRandomItem(attributesData.content) || 'Cotton';
    const color = getRandomItem(attributesData.color) || 'Navy Blue';
    const composition = getRandomItem(attributesData.composition) || '100% Cotton';
    const gsm = getRandomItem(attributesData.gsm) || 180;
    const width = getRandomItem(attributesData.width) || '58 inch';
    const fabricImage = getRandomItem(attributesData.fabricImage) || '#1e3a8a';

    cards.push({
      id: `stk_${quoteId}_${i + 1}`,
      type: 'Stock',
      title: `${composition} ${structure}`,
      sku: `SKU-STK-${1000 + i + Math.floor(Math.random() * 8999)}`,
      structure,
      content,
      composition,
      color,
      gsm,
      width,
      unit,
      priceFormatted: formatPrice(price, unit),
      priceBase: price,
      quantityFormatted: formatQuantity(qty, unit),
      availableQuantity: qty,
      fabricImage
    });
  }
  return cards;
}

/**
 * Generates NOOS (Never Out Of Stock) Fabric Cards based on attributes.json data
 */
function generateNoosCards(count, quoteId) {
  const cards = [];
  for (let i = 0; i < count; i++) {
    const unit = getRandomItem(attributesData.unitOfMeasurement) || 'm';
    const price = getRandomItem(attributesData.priceBase) || 220;
    const qty = getRandomItem(attributesData.availableQuantity) || 5000;
    const structure = getRandomItem(attributesData.structure) || 'Twill';
    const content = getRandomItem(attributesData.content) || 'Polyester';
    const color = getRandomItem(attributesData.color) || 'Optic White';
    const composition = getRandomItem(attributesData.composition) || '65% Cotton 35% Polyester';
    const gsm = getRandomItem(attributesData.gsm) || 220;
    const width = getRandomItem(attributesData.width) || '60 inch';
    const fabricImage = getRandomItem(attributesData.fabricImage) || '#dc143c';

    cards.push({
      id: `nos_${quoteId}_${i + 1}`,
      type: 'NOOS',
      title: `${composition} ${structure}`,
      sku: `SKU-NOS-${2000 + i + Math.floor(Math.random() * 8999)}`,
      structure,
      content,
      composition,
      color,
      gsm,
      width,
      unit,
      priceFormatted: formatPrice(price, unit),
      priceBase: price,
      quantityFormatted: formatQuantity(qty, unit),
      availableQuantity: qty,
      fabricImage
    });
  }
  return cards;
}

/**
 * Generates MTO (Make To Order) Fabric Quotes with technical specifications
 */
function generateMtoQuotes(count, quoteId) {
  const quotes = [];
  for (let i = 0; i < count; i++) {
    const unit = getRandomItem(attributesData.unitOfMeasurement) || 'm';
    const price = getRandomItem(attributesData.priceBase) || 320;
    const structure = getRandomItem(attributesData.structure) || 'French Terry';
    const content = getRandomItem(attributesData.content) || 'Cotton';
    const composition = getRandomItem(attributesData.composition) || '100% Cotton';
    const gsm = getRandomItem(attributesData.gsm) || 280;
    const greigeMoqVal = getRandomItem(attributesData.greigeMoqBase) || 2000;
    const printTech = getRandomItem(attributesData.printingTechnique) || 'Digital Reactive';
    const printMoqVal = getRandomItem(attributesData.printingMoqBase) || 500;
    const dyeTech = getRandomItem(attributesData.dyeingTechnique) || 'Reactive Solid Dye';
    const dyeMoqVal = getRandomItem(attributesData.dyeingMoqBase) || 1000;
    const tat = getRandomItem(attributesData.tat) || '30 Days';

    quotes.push({
      id: `mto_${quoteId}_${i + 1}`,
      type: 'MTO',
      title: `${content} ${structure}`,
      composition,
      specifications: {
        structure,
        composition,
        content,
        gsm: `${gsm} gsm`,
        greigeMoq: formatQuantity(greigeMoqVal, unit),
        printingTechnique: printTech,
        printingMoq: printMoqVal === 'NA' ? 'NA' : formatQuantity(printMoqVal, unit),
        dyeingTechnique: dyeTech,
        dyeingMoq: dyeMoqVal === 'NA' ? 'NA' : formatQuantity(dyeMoqVal, unit),
        price: formatPrice(price, unit),
        tat
      }
    });
  }
  return quotes;
}

/**
 * Hardcoded Stock Fabrics for Diwali Occasion Wear queries
 */
export const DIWALI_STOCK_CARDS = [
  {
    id: 'stk_diwali_1',
    type: 'Stock',
    title: '100% Polyester Jacquard',
    sku: 'FBT/WV/SF/1085',
    structure: 'Jacquard',
    content: 'Polyester',
    composition: '100% Polyester',
    color: 'Gold',
    gsm: 170,
    width: '56 inch',
    unit: 'm',
    priceFormatted: '₹ 180/m',
    priceBase: 180,
    quantityFormatted: '191 m',
    availableQuantity: 191,
    fabricImage: '/images/Image 2.jpeg',
    fabricImageCandidates: [
      '/images/Image 2.jpeg',
      '/images/Stock 1.jpeg',
      '/images/Image 2.jpg',
      '/images/Image 2.png',
      '/Image 2.jpeg',
      '/Stock 1.jpeg'
    ]
  },
  {
    id: 'stk_diwali_2',
    type: 'Stock',
    title: '100% Polyester Jacquard',
    sku: 'FBT/WV/SF/1084',
    structure: 'Jacquard',
    content: 'Polyester',
    composition: '100% Polyester',
    color: 'Steel Blue',
    gsm: 80,
    width: '44 inch',
    unit: 'm',
    priceFormatted: '₹ 80/m',
    priceBase: 80,
    quantityFormatted: '209 m',
    availableQuantity: 209,
    fabricImage: '/images/Image 1.jpeg',
    fabricImageCandidates: [
      '/images/Image 1.jpeg',
      '/images/Image 4.png',
      '/images/Image 1.jpg',
      '/images/Image 1.png',
      '/Image 1.jpeg',
      '/Image 4.png'
    ]
  },
  {
    id: 'stk_diwali_3',
    type: 'Stock',
    title: '100% Polyester Floral Jacquard',
    sku: 'FBT/WV/SF/2249',
    structure: 'Jacquard',
    content: 'Polyester',
    composition: '100% Polyester',
    color: 'White',
    gsm: 103,
    width: '42 inch',
    unit: 'm',
    priceFormatted: '₹ 95/m',
    priceBase: 95,
    quantityFormatted: '1,800 m',
    availableQuantity: 1800,
    fabricImage: '/images/Image 3.png',
    fabricImageCandidates: [
      '/images/Image 3.png',
      '/images/Image 2.jpeg',
      '/images/Image 3.jpeg',
      '/images/Image 3.jpg',
      '/Image 3.png'
    ]
  },
  {
    id: 'stk_diwali_4',
    type: 'Stock',
    title: '100% Polyester Stone Jacquard',
    sku: 'FBT/WV/SF/2172',
    structure: 'Jacquard',
    content: 'Polyester',
    composition: '100% Polyester',
    color: 'Turquoise',
    gsm: 100,
    width: '44 inch',
    unit: 'm',
    priceFormatted: '₹ 100/m',
    priceBase: 100,
    quantityFormatted: '1,800 m',
    availableQuantity: 1800,
    fabricImage: '/images/Image 4.png',
    fabricImageCandidates: [
      '/images/Image 4.png',
      '/images/Image 3.png',
      '/images/Image 4.jpeg',
      '/images/Image 4.jpg',
      '/Image 4.png'
    ]
  }
];

/**
 * Hardcoded NOOS Fabrics for Diwali Occasion Wear queries
 */
export const DIWALI_NOOS_CARDS = [
  {
    id: 'nos_diwali_1',
    type: 'NOOS',
    title: 'Dyed Nylon Viscose',
    sku: 'FBT/WV/NOOS/24620',
    structure: 'Plain',
    content: 'Viscose Blend',
    composition: '80% Viscose 20% Nylon',
    color: 'Mauve',
    gsm: 95,
    width: '56 inch',
    unit: 'm',
    priceFormatted: '₹ 110/m',
    priceBase: 110,
    quantityFormatted: '5,000 m',
    availableQuantity: 5000,
    fabricImage: '/images/NOOS 1.jpeg',
    fabricImageCandidates: [
      '/images/NOOS 1.jpeg',
      '/images/NOOS1.jpeg',
      '/images/NOOS 1.jpg',
      '/images/NOOS1.jpg',
      '/NOOS 1.jpeg',
      '/NOOS 1.jpg'
    ]
  },
  {
    id: 'nos_diwali_2',
    type: 'NOOS',
    title: 'Nylon Viscose Stripes',
    sku: 'FBT/WV/NOOS/29270',
    structure: 'Dobby',
    content: 'Viscose Blend',
    composition: '80% Viscose 20% Nylon',
    color: 'Cream / Beige',
    gsm: 88,
    width: '56 inch',
    unit: 'm',
    priceFormatted: '₹ 123/m',
    priceBase: 123,
    quantityFormatted: '5,000 m',
    availableQuantity: 5000,
    fabricImage: '/images/NOOS 2.jpeg',
    fabricImageCandidates: [
      '/images/NOOS 2.jpeg',
      '/images/NOOS2.jpeg',
      '/images/NOOS 2.jpg',
      '/images/NOOS2.jpg',
      '/NOOS 2.jpeg',
      '/NOOS 2.jpg'
    ]
  },
  {
    id: 'nos_diwali_3',
    type: 'NOOS',
    title: 'Dyed Organza',
    sku: 'FBT/WV/NOOS/31399',
    structure: 'Organza',
    content: 'Viscose',
    composition: '100% Viscose',
    color: 'Terracotta Coral',
    gsm: 55,
    width: '44 inch',
    unit: 'm',
    priceFormatted: '₹ 145/m',
    priceBase: 145,
    quantityFormatted: '5,000 m',
    availableQuantity: 5000,
    fabricImage: '/images/NOOS 3.jpeg',
    fabricImageCandidates: [
      '/images/NOOS 3.jpeg',
      '/images/NOOS3.jpeg',
      '/images/NOOS 3.jpg',
      '/images/NOOS3.jpg',
      '/NOOS 3.jpeg',
      '/NOOS 3.jpg'
    ]
  },
  {
    id: 'nos_diwali_4',
    type: 'NOOS',
    title: 'Poly Shimmer',
    sku: 'FBT/WV/NOOS/33803',
    structure: 'Plain',
    content: 'Polyester',
    composition: '100% Polyester',
    color: 'Metallic Plum',
    gsm: 35,
    width: '44 inch',
    unit: 'm',
    priceFormatted: '₹ 105/m',
    priceBase: 105,
    quantityFormatted: '5,000 m',
    availableQuantity: 5000,
    fabricImage: '/images/NOOS 4.png',
    fabricImageCandidates: [
      '/images/NOOS 4.png',
      '/images/NOOS4.png',
      '/images/NOOS 4.jpeg',
      '/images/NOOS 4.jpg',
      '/NOOS 4.png'
    ]
  }
];

/**
 * Hardcoded MTO Fabrics for Diwali Occasion Wear queries
 */
export const DIWALI_MTO_QUOTES = [
  {
    id: 'mto_diwali_1',
    type: 'MTO',
    title: 'Cotton Satin',
    sku: 'SKU-MTO-3001',
    composition: '100% Cotton',
    specifications: {
      structure: 'Satin',
      content: '100% Cotton',
      composition: '100% Cotton',
      gsm: '140 gsm',
      greigeMoq: '600 m',
      printingTechnique: 'Digital Printing',
      printingMoq: '100 m',
      dyeingTechnique: 'Reactive Dyeing',
      dyeingMoq: '1000 m',
      price: '₹ 138/m',
      tat: '20 Days'
    }
  },
  {
    id: 'mto_diwali_2',
    type: 'MTO',
    title: 'PV Chanderi',
    sku: 'SKU-MTO-3002',
    composition: '80% Viscose 20% Polyester',
    specifications: {
      structure: 'Dobby',
      content: '80% Viscose 20% Polyester',
      composition: '80% Viscose 20% Polyester',
      gsm: '85 gsm',
      greigeMoq: '1000 m',
      printingTechnique: 'Rotary',
      printingMoq: '1500 m',
      dyeingTechnique: 'Reactive Dyeing',
      dyeingMoq: '1000 m',
      price: '₹ 145/m',
      tat: '7 Days'
    }
  }
];

/**
 * Checks if the chat history for a given quotation session mentions both "occasion wear" and "diwali collection"
 */
function isDiwaliOccasionSession(quoteId) {
  if (!quoteId) return false;
  try {
    const historyRaw = typeof window !== 'undefined' ? localStorage.getItem('fabrito_chat_history') : null;
    const history = historyRaw ? JSON.parse(historyRaw) : [];
    const historyItem = history.find((h) => h.id === quoteId);

    const chatIds = new Set(
      historyItem && Array.isArray(historyItem.chats) ? historyItem.chats : [quoteId]
    );

    const messagesRaw = typeof window !== 'undefined' ? localStorage.getItem('fabrito_chat_messages') : null;
    const messages = messagesRaw ? JSON.parse(messagesRaw) : [];

    const checkText = (text) => {
      if (!text) return false;
      const lower = String(text).toLowerCase();
      return lower.includes('occasion wear') && lower.includes('diwali collection');
    };

    if (historyItem && checkText(historyItem.title)) {
      return true;
    }

    return messages.some(
      (m) => (chatIds.has(m.chatId) || m.chatId === quoteId) && (checkText(m.userInput) || checkText(m.systemReply))
    );
  } catch (err) {
    console.warn('Failed to verify Diwali session context:', err);
    return false;
  }
}

/**
 * Main Quote Generation Engine conforming to prototype distribution specifications:
 * - Stock: 25% chance of 0; 75% chance of 3-10
 * - NOOS: 25% chance of 0; 75% chance of 3-10
 * - MTO: 25% chance of 0; 75% chance of 1-6
 */
export function getOrCreateQuotationData(quoteId) {
  if (!quoteId) return { stockCards: [], noosCards: [], mtoQuotes: [], matchCountString: '0 Matches' };

  const storageKey = `fabrito_quote_data_${quoteId}`;
  const existingRaw = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
  const isDiwali = isDiwaliOccasionSession(quoteId);

  if (existingRaw) {
    try {
      const parsed = JSON.parse(existingRaw);
      let needsUpdate = false;

      // Ensure Diwali hardcoded cards are present at top if query matches
      if (isDiwali) {
        const hasDiwaliStockCards = parsed.stockCards?.some((c) => c.id === 'stk_diwali_1');
        if (!hasDiwaliStockCards) {
          const currentCards = Array.isArray(parsed.stockCards) && parsed.stockCards.length > 0
            ? parsed.stockCards
            : generateStockCards(4, quoteId);
          parsed.stockCards = [...DIWALI_STOCK_CARDS, ...currentCards];
          needsUpdate = true;
        } else {
          // Sync titles, colors, and fabricImages for any previously generated Diwali cards
          parsed.stockCards = parsed.stockCards.map((card) => {
            const diwaliMatch = DIWALI_STOCK_CARDS.find((d) => d.id === card.id);
            if (diwaliMatch) {
              if (
                card.title !== diwaliMatch.title ||
                card.fabricImage !== diwaliMatch.fabricImage ||
                card.color !== diwaliMatch.color ||
                JSON.stringify(card.fabricImageCandidates) !== JSON.stringify(diwaliMatch.fabricImageCandidates)
              ) {
                needsUpdate = true;
                return {
                  ...card,
                  title: diwaliMatch.title,
                  color: diwaliMatch.color,
                  fabricImage: diwaliMatch.fabricImage,
                  fabricImageCandidates: diwaliMatch.fabricImageCandidates
                };
              }
            }
            return card;
          });

          if (parsed.stockCards.length <= 4) {
            const extraStock = generateStockCards(4, quoteId);
            parsed.stockCards = [...parsed.stockCards, ...extraStock];
            needsUpdate = true;
          }
        }

        const hasDiwaliNoosCards = parsed.noosCards?.some((c) => c.id === 'nos_diwali_1');
        if (!hasDiwaliNoosCards) {
          const currentNoosCards = Array.isArray(parsed.noosCards) && parsed.noosCards.length > 0
            ? parsed.noosCards
            : generateNoosCards(4, quoteId);
          parsed.noosCards = [...DIWALI_NOOS_CARDS, ...currentNoosCards];
          needsUpdate = true;
        } else {
          // Sync titles, colors, and fabricImages for any previously generated Diwali NOOS cards
          parsed.noosCards = parsed.noosCards.map((card) => {
            const diwaliMatch = DIWALI_NOOS_CARDS.find((d) => d.id === card.id);
            if (diwaliMatch) {
              if (
                card.title !== diwaliMatch.title ||
                card.fabricImage !== diwaliMatch.fabricImage ||
                card.color !== diwaliMatch.color ||
                JSON.stringify(card.fabricImageCandidates) !== JSON.stringify(diwaliMatch.fabricImageCandidates)
              ) {
                needsUpdate = true;
                return {
                  ...card,
                  title: diwaliMatch.title,
                  color: diwaliMatch.color,
                  fabricImage: diwaliMatch.fabricImage,
                  fabricImageCandidates: diwaliMatch.fabricImageCandidates
                };
              }
            }
            return card;
          });

          if (parsed.noosCards.length <= 4) {
            const extraNoos = generateNoosCards(4, quoteId);
            parsed.noosCards = [...parsed.noosCards, ...extraNoos];
            needsUpdate = true;
          }
        }

        // For Diwali quotation, restrict MTO to exactly the two hardcoded options
        const isExactDiwaliMto =
          Array.isArray(parsed.mtoQuotes) &&
          parsed.mtoQuotes.length === 2 &&
          parsed.mtoQuotes[0]?.id === 'mto_diwali_1' &&
          parsed.mtoQuotes[1]?.id === 'mto_diwali_2';

        if (!isExactDiwaliMto) {
          parsed.mtoQuotes = [...DIWALI_MTO_QUOTES];
          needsUpdate = true;
        }
      }

      // Migrate Stock Cards currency
      if (Array.isArray(parsed.stockCards)) {
        parsed.stockCards = parsed.stockCards.map((card) => {
          if (card.priceFormatted && card.priceFormatted.includes('$')) {
            needsUpdate = true;
            return {
              ...card,
              priceFormatted: card.priceFormatted.replace(/\$/g, '₹')
            };
          }
          return card;
        });
      }

      // Migrate NOOS Cards currency
      if (Array.isArray(parsed.noosCards)) {
        parsed.noosCards = parsed.noosCards.map((card) => {
          if (card.priceFormatted && card.priceFormatted.includes('$')) {
            needsUpdate = true;
            return {
              ...card,
              priceFormatted: card.priceFormatted.replace(/\$/g, '₹')
            };
          }
          return card;
        });
      }

      // Migrate MTO Quotes currency & composition
      if (Array.isArray(parsed.mtoQuotes)) {
        parsed.mtoQuotes = parsed.mtoQuotes.map((mto) => {
          let updatedMto = { ...mto };
          if (updatedMto.specifications?.price && updatedMto.specifications.price.includes('$')) {
            needsUpdate = true;
            updatedMto.specifications = {
              ...updatedMto.specifications,
              price: updatedMto.specifications.price.replace(/\$/g, '₹')
            };
          }
          if (updatedMto.price && String(updatedMto.price).includes('$')) {
            needsUpdate = true;
            updatedMto.price = String(updatedMto.price).replace(/\$/g, '₹');
          }
          const currentComp = updatedMto.specifications?.composition || updatedMto.composition;
          if (!currentComp || !/\d%/.test(currentComp)) {
            const content = updatedMto.specifications?.content || updatedMto.content || 'Cotton';
            const matchedComp = attributesData.composition.find((c) =>
              c.toLowerCase().includes(content.toLowerCase())
            ) || getRandomItem(attributesData.composition) || '100% Cotton';
            needsUpdate = true;
            updatedMto.composition = matchedComp;
            updatedMto.specifications = {
              ...updatedMto.specifications,
              composition: matchedComp
            };
          }
          return updatedMto;
        });
      }

      if (needsUpdate) {
        const sCount = parsed.stockCards?.length || 0;
        const nCount = parsed.noosCards?.length || 0;
        const mCount = parsed.mtoQuotes?.length || 0;
        const parts = [];
        if (sCount > 0) parts.push(`${sCount} Stock`);
        if (nCount > 0) parts.push(`${nCount} NOOS`);
        if (mCount > 0) parts.push(`${mCount} MTO`);
        parsed.matchCountString = parts.length > 0 ? parts.join(' • ') : '0 Matches';
        localStorage.setItem(storageKey, JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      console.warn('Failed to parse quote data from localStorage, re-generating...', e);
    }
  }

  // Calculate counts based on probability distribution
  const hasStock = Math.random() >= 0.25;
  const stockCount = hasStock ? Math.floor(Math.random() * 8) + 3 : 0; // 3 to 10

  const hasNoos = Math.random() >= 0.25;
  const noosCount = hasNoos ? Math.floor(Math.random() * 8) + 3 : 0; // 3 to 10

  const hasMto = Math.random() >= 0.25;
  const mtoCount = hasMto ? Math.floor(Math.random() * 6) + 1 : 0; // 1 to 6

  let stockCards = generateStockCards(stockCount, quoteId);
  let noosCards = generateNoosCards(noosCount, quoteId);
  let mtoQuotes = generateMtoQuotes(mtoCount, quoteId);

  // If Diwali Occasion query, prepend the 4 hardcoded Stock & NOOS fabrics, and strictly set the 2 MTO fabrics
  if (isDiwali) {
    const extraStock = stockCards.length > 0 ? stockCards : generateStockCards(4, quoteId);
    stockCards = [...DIWALI_STOCK_CARDS, ...extraStock];

    const extraNoos = noosCards.length > 0 ? noosCards : generateNoosCards(4, quoteId);
    noosCards = [...DIWALI_NOOS_CARDS, ...extraNoos];

    mtoQuotes = [...DIWALI_MTO_QUOTES];
  }

  const finalStockCount = stockCards.length;
  const finalNoosCount = noosCards.length;
  const finalMtoCount = mtoQuotes.length;

  // Build matchCount string
  const summaryParts = [];
  if (finalStockCount > 0) summaryParts.push(`${finalStockCount} Stock`);
  if (finalNoosCount > 0) summaryParts.push(`${finalNoosCount} NOOS`);
  if (finalMtoCount > 0) summaryParts.push(`${finalMtoCount} MTO`);
  const matchCountString = summaryParts.length > 0 ? summaryParts.join(' • ') : '0 Matches';

  const quotationData = {
    quoteId,
    stockCards,
    noosCards,
    mtoQuotes,
    matchCountString
  };

  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify(quotationData));
    }
  } catch (e) {
    console.error('Failed to write quotation data to localStorage', e);
  }

  return quotationData;
}
