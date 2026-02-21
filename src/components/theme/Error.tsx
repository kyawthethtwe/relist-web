export const Error = ({ message }: { message?: string }) => {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h1 className="mb-4 text-4xl font-bold">Oops!</h1>
      <p className="mb-8 text-lg">{message || "Something went wrong. Please try again later."}</p>
    </div>
  );
};
