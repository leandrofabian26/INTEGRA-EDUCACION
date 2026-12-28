type Props = { title: string; description?: string };

/* Va directo sobre el mar, por eso el texto es blanco. */
export default function PageHeader({ title, description }: Props) {
  return (
    <div className="mb-6 text-white">
      <h1 className="break-words">{title}</h1>
      {description && <p className="mt-2 text-[1.1rem]">{description}</p>}
    </div>
  );
}
