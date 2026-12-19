export type Work = {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  /** Optional high-resolution image for desktop hover (and later CMS). */
  previewImage?: string;
  background: string;
};

export const featuredWorks: Work[] = [
  {
    id: 'lueur-hair-salon',
    slug: 'lueur-hair-salon',
    title: 'Lueur Hair Salon',
    category: 'Direction / Design / Development',
    image: '/images/works/lueur.png',
    background: '#d2d5d7',
  },
  {
    id: 'nagayama-kuryu',
    slug: 'nagayama-kuryu',
    title: 'Nagayama Kuryu',
    category: 'Direction / Design / Development',
    image: '/images/works/nagayama.png',
    background: '#A0A883',
  },
  {
    id: 'ochaki-studio',
    slug: 'ochaki-studio',
    title: 'OCHAKI STUDIO',
    category: 'Direction / Design / Development',
    image: '/images/works/ochaki.png',
    background: '#e0ecf2',
  },
];
