// Flips dual_market_access in both places it can live, so the UI stays in sync either way.
export const toggleDualMarketInCache = (userId) => (old) => {
  if (!old) return old
  return {
    ...old,
    rows: old.rows.map((user) => {
      if (user._id !== userId) return user
      const nextValue = !(
        !!user.dual_market_access ||
        !!user?.user_dealer_details?.dual_market_access
      )
      return {
        ...user,
        dual_market_access: nextValue,
        ...(user.user_dealer_details && {
          user_dealer_details: {
            ...user.user_dealer_details,
            dual_market_access: nextValue,
          },
        }),
      }
    }),
  }
}
