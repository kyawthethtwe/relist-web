export const Error = ({ message }: { message?: string }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold mb-4">Oops!</h1>
      <p className="text-lg mb-8">{message || "Something went wrong. Please try again later."}</p>
    </div>
  );
};
