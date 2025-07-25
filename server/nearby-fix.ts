// Função corrigida para busca de negócios próximos
import { db } from "./db";
import { businesses, categories } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function getNearbyBusinessesFixed(filters: {
  neighborhood?: string;
  city?: string;
  state?: string;
  userId?: number;
}) {
  try {
    console.log('=== INICIANDO BUSCA DE NEGÓCIOS PRÓXIMOS ===');
    console.log('Filtros recebidos:', filters);

    // Query para buscar todos os negócios ativos com informações completas
    const result = await db
      .select({
        id: businesses.id,
        name: businesses.name,
        description: businesses.description,
        address: businesses.address,
        neighborhood: businesses.neighborhood,
        city: businesses.city,
        state: businesses.state,
        zipCode: businesses.zipCode,
        phone: businesses.phone,
        website: businesses.website,
        email: businesses.email,
        rating: businesses.rating,
        photos: businesses.photos,
        isVerified: businesses.isVerified,
        categoryId: businesses.categoryId,
        workingHours: businesses.workingHours,
        priceRange: businesses.priceRange,
        instagram: businesses.instagram,
        local: businesses.local,
        street: businesses.street,
        categoryName: categories.name
      })
      .from(businesses)
      .leftJoin(categories, eq(businesses.categoryId, categories.id))
      .where(eq(businesses.isActive, true));

    console.log(`Total de negócios ativos encontrados: ${result.length}`);

    // Processar cada negócio para calcular pontuação de proximidade
    const businessesWithProximity = result.map(business => {
      let proximityScore = 0;
      
      console.log(`\n--- Verificando negócio: ${business.name} ---`);
      console.log(`Dados do negócio: bairro="${business.neighborhood}", cidade="${business.city}", estado="${business.state}"`);
      
      // Match de bairro (prioridade máxima: 100 pontos)
      if (filters.neighborhood && business.neighborhood) {
        const businessNeighborhood = business.neighborhood.toLowerCase().trim();
        const filterNeighborhood = filters.neighborhood.toLowerCase().trim();
        if (businessNeighborhood.includes(filterNeighborhood) || filterNeighborhood.includes(businessNeighborhood)) {
          proximityScore = 100;
          console.log(`✅ MATCH DE BAIRRO! "${business.neighborhood}" ≈ "${filters.neighborhood}" - Score: ${proximityScore}`);
        } else {
          console.log(`❌ Bairro não confere: "${business.neighborhood}" ≠ "${filters.neighborhood}"`);
        }
      }

      // Match de cidade (prioridade média: 50 pontos)
      if (proximityScore === 0 && filters.city && business.city) {
        const businessCity = business.city.toLowerCase().trim();
        const filterCity = filters.city.toLowerCase().trim();
        if (businessCity.includes(filterCity) || filterCity.includes(businessCity)) {
          proximityScore = 50;
          console.log(`✅ MATCH DE CIDADE! "${business.city}" ≈ "${filters.city}" - Score: ${proximityScore}`);
        } else {
          console.log(`❌ Cidade não confere: "${business.city}" ≠ "${filters.city}"`);
        }
      }

      // Match de estado (prioridade baixa: 10 pontos)
      if (proximityScore === 0 && filters.state && business.state) {
        const businessState = business.state.toLowerCase().trim();
        const filterState = filters.state.toLowerCase().trim();
        if (businessState.includes(filterState) || filterState.includes(businessState)) {
          proximityScore = 10;
          console.log(`✅ MATCH DE ESTADO! "${business.state}" ≈ "${filters.state}" - Score: ${proximityScore}`);
        } else {
          console.log(`❌ Estado não confere: "${business.state}" ≠ "${filters.state}"`);
        }
      }

      console.log(`Score final para ${business.name}: ${proximityScore}`);

      return {
        ...business,
        proximityScore,
        isFavorited: false
      };
    });

    // Filtrar apenas negócios com match de localização
    const matchingBusinesses = businessesWithProximity.filter(b => b.proximityScore > 0);
    
    console.log(`\n=== RESULTADO DA BUSCA ===`);
    console.log(`Negócios com match de localização: ${matchingBusinesses.length}`);
    matchingBusinesses.forEach(b => {
      console.log(`- ${b.name} (Score: ${b.proximityScore}) - ${b.neighborhood}, ${b.city}, ${b.state}`);
    });

    // Ordenar por pontuação de proximidade (maior primeiro)
    const sortedBusinesses = matchingBusinesses.sort((a, b) => {
      return b.proximityScore - a.proximityScore;
    });

    console.log('=== FIM DA BUSCA ===\n');
    return sortedBusinesses;

  } catch (error) {
    console.error('❌ Erro ao buscar negócios próximos:', error);
    return [];
  }
}