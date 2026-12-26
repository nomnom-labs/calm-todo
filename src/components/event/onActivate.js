// Gives a role="button" element the keyboard behaviour of a real button
export const onActivate = (action) => (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    action();
  }
};
