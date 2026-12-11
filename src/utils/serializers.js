function idOf(value) {
  return value?._id?.toString() ?? value?.id?.toString();
}

export function serializeUser(user) {
  return {
    id: idOf(user),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function serializePooja(pooja) {
  return {
    id: idOf(pooja),
    slug: pooja.slug,
    name: pooja.name,
    nameHi: pooja.nameHi,
    duration: pooja.duration,
    basePrice: pooja.basePrice,
    description: pooja.description,
    category: pooja.category,
    image: pooja.image,
    published: pooja.published,
  };
}

export function serializePandit(pandit) {
  return {
    id: idOf(pandit),
    name: pandit.name,
    city: pandit.city,
    languages: pandit.languages,
    experienceYears: pandit.experienceYears,
    rating: pandit.rating,
    reviewCount: pandit.reviewCount,
    priceFrom: pandit.priceFrom,
    specialties: pandit.specialties,
    bio: pandit.bio,
    image: pandit.image,
    available: pandit.available,
  };
}

export function serializePoojaRequest(request) {
  return {
    id: idOf(request),
    name: request.name,
    nameHi: request.nameHi,
    duration: request.duration,
    basePrice: request.basePrice,
    description: request.description,
    category: request.category,
    image: request.image,
    status: request.status,
    requestedByName: request.requestedByName,
    requestedByEmail: request.requestedByEmail,
    createdAt: request.createdAt.toISOString(),
    reviewedAt: request.reviewedAt?.toISOString(),
    adminNote: request.adminNote ?? undefined,
  };
}

export function serializeBooking(booking) {
  return {
    id: idOf(booking),
    poojaName: booking.poojaName,
    panditName: booking.panditName,
    contactName: booking.contactName,
    contactPhone: booking.contactPhone,
    date: booking.date,
    time: booking.time,
    address: booking.address,
    notes: booking.notes,
    amount: booking.amount,
    status: booking.status,
    createdAt: booking.createdAt.toISOString(),
  };
}
