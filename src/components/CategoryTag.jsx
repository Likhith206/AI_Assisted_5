import './CategoryTag.css';

/**
 * Coloured pill for a category. The colour is user data, so it is passed to the
 * stylesheet as a CSS custom property; all actual styling lives in CategoryTag.css.
 */
export default function CategoryTag({ category, as: Tag = 'span', className = '', ...rest }) {
  return (
    <Tag className={`category-tag ${className}`} style={{ '--tag-color': category.color }} {...rest}>
      <span className="category-tag-dot" aria-hidden="true" />
      <span className="category-tag-name">{category.name}</span>
    </Tag>
  );
}
