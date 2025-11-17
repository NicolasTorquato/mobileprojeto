// services/apiFood.js  → VERSÃO INQUEBRÁVEL
export const searchFoods = async (query) => {
  // 1. Primeiro tenta a API real com User-Agent correto
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        query
      )}&search_simple=1&action=process&json=1&page_size=20`,
      {
        headers: {
          'User-Agent':
            'NutriApp/1.0 (+https://github.com/nutriapp)', // ← ESSA LINHA É OBRIGATÓRIA AGORA
        },
      }
    );

    if (!response.ok) throw new Error('HTTP ' + response.status);

    const data = await response.json();
    if (!data.products || data.products.length === 0) throw new Error('Sem produtos');

    return data.products
      .map((p) => {
        const n = p.nutriments || {};
        return {
          id: p.code || Date.now().toString(),
          name: p.product_name || p.product_name_pt || 'Alimento sem nome',
          image: p.image_front_url || p.image_url || 'https://via.placeholder.com/120',
          nutrients: {
            kcal: Number(n['energy-kcal_100g'] || n['energy-kcal'] || 0),
            proteina: Number(n.proteins_100g || n.proteins || 0),
            carboidratos: Number(n.carbohydrates_100g || n.carbohydrates || 0),
            gordura: Number(n.fat_100g || n.fat || 0),
          },
        };
      })
      .filter((a) => a.nutrients.kcal > 0);
  } catch (error) {
    // 2. Se a API cair → usa fallback offline (nunca mais trava)
    console.log('API offline → usando fallback');
    const fallback = [
      { name: 'Arroz branco cozido', image: 'https://via.placeholder.com/120?text=Arroz', nutrients: { kcal: 130, proteina: 2.7, carboidratos: 28, gordura: 0.3 } },
      { name: 'Feijão carioca cozido', image: 'https://via.placeholder.com/120?text=Feijão', nutrients: { kcal: 77, proteina: 4.9, carboidratos: 14, gordura: 0.5 } },
      { name: 'Peito de frango grelhado', image: 'https://via.placeholder.com/120?text=Frango', nutrients: { kcal: 165, proteina: 31, carboidratos: 0, gordura: 3.6 } },
      { name: 'Ovo cozido', image: 'https://via.placeholder.com/120?text=Ovo', nutrients: { kcal: 78, proteina: 6.3, carboidratos: 0.6, gordura: 5.3 } },
      { name: 'Banana prata', image: 'https://via.placeholder.com/120?text=Banana', nutrients: { kcal: 89, proteina: 1.1, carboidratos: 23, gordura: 0.3 } },
      { name: 'Batata doce cozida', image: 'https://via.placeholder.com/120?text=Batata+Doce', nutrients: { kcal: 86, proteina: 1.6, carboidratos: 20, gordura: 0.1 } },
      { name: 'Leite integral', image: 'https://via.placeholder.com/120?text=Leite', nutrients: { kcal: 61, proteina: 3.2, carboidratos: 4.6, gordura: 3.3 } },
      { name: 'Pão francês', image: 'https://via.placeholder.com/120?text=Pão', nutrients: { kcal: 300, proteina: 8, carboidratos: 58, gordura: 1.5 } },
    ];

    const lower = query.toLowerCase();
    return fallback
      .filter((f) => f.name.toLowerCase().includes(lower))
      .map((f) => ({
        ...f,
        id: Date.now().toString() + Math.random(),
      }));
  }
};