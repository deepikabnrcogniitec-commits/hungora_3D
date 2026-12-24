const U = (id: string) => `https://images.unsplash.com/${id}?w=720&h=720&q=74&auto=format&fit=crop`

/** Cuisine categories shown on the home page. `search` is what the restaurant search is asked for. */
export const cuisines = [
  { name: 'South Indian Meals', search: 'South Indian', tagline: 'Authentic flavours of South India.', image: U('photo-1625398407796-82650a8c135f') },
  { name: 'Chettinad Cuisine', search: 'Chettinad', tagline: 'Bold, aromatic flavours from Karaikudi.', image: U('photo-1657196118354-f25f29fe636d') },
  { name: 'Biryani', search: 'Biryani', tagline: 'Slow-cooked, fragrant and richly layered.', image: U('photo-1691171047312-d809eccef46d') },
  { name: 'North Indian Cuisine', search: 'North Indian', tagline: 'Creamy curries and tandoor classics.', image: U('photo-1631452180519-c014fe946bc7') },
  { name: 'Chinese Cuisine', search: 'Chinese', tagline: 'Wok-tossed favourites and dim sum.', image: U('photo-1563245372-f21724e3856d') },
  { name: 'Italian Cuisine', search: 'Italian', tagline: 'Wood-fired pizzas and fresh pasta.', image: U('photo-1565299624946-b28f40a0ae38') },
  { name: 'Japanese Cuisine', search: 'Japanese', tagline: 'Fresh sushi and delicate flavours.', image: U('photo-1553621042-f6e147245754') },
  { name: 'Continental Cuisine', search: 'Continental', tagline: 'Classic grills and European plates.', image: U('photo-1600891964092-4316c288032e') },
]
