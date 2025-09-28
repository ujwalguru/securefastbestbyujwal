import Footer from '../Footer';

export default function FooterExample() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Footer Component</h3>
          <p className="text-muted-foreground">The footer is displayed at the bottom</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}