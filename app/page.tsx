"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <div className="text-center max-w-3xl mx-auto slide-in">
          {/* Logo/Title */}
          <h1 className="text-5xl md:text-7xl font-bold text-black dark:text-white mb-6">
            be.quant <span className="text-orange-600">Judge</span>
          </h1>

          {/* Tagline */}
          <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 mb-8 font-light">
            Master coding problems. Climb the leaderboard. Become a better developer.
          </p>

          {/* Description */}
          <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Practice coding problems from easy to hard. Get instant feedback, learn from solutions, and track your
            progress.
          </p>

          {/* CTA Button */}
          <Link href="/problems">
            <Button
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-6 text-lg font-semibold rounded-lg transition-colors"
            >
              Start Solving
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 dark:bg-gray-900 py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-black dark:text-white">Why be.quant Judge?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Comprehensive Problems",
                description: "Hundreds of problems covering all topics and difficulty levels",
              },
              {
                title: "Instant Feedback",
                description: "Run tests and get immediate feedback on your solutions",
              },
              {
                title: "Track Progress",
                description: "Monitor your improvement and compete on the leaderboard",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <h3 className="text-lg font-semibold mb-2 text-black dark:text-white">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="py-20 px-4 bg-white dark:bg-black">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-black dark:text-white">By The Numbers</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { number: "500+", label: "Problems" },
              { number: "50K+", label: "Active Users" },
              { number: "1M+", label: "Solutions Submitted" },
              { number: "95%", label: "Success Rate" },
            ].map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-orange-600 mb-2">{stat.number}</div>
                <div className="text-gray-600 dark:text-gray-400 text-lg">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-black dark:text-white">Problem Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Arrays", count: "120" },
              { name: "Strings", count: "95" },
              { name: "Trees", count: "85" },
              { name: "Graphs", count: "70" },
              { name: "Dynamic Programming", count: "60" },
              { name: "Linked Lists", count: "45" },
              { name: "Stacks & Queues", count: "40" },
              { name: "Math", count: "35" },
            ].map((category, idx) => (
              <div
                key={idx}
                className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-center hover:border-orange-600 dark:hover:border-orange-400 transition-colors cursor-pointer"
              >
                <div className="text-2xl font-bold text-orange-600 mb-2">{category.count}</div>
                <div className="text-black dark:text-white font-semibold">{category.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="py-20 px-4 bg-white dark:bg-black">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-black dark:text-white">What Users Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Alex Chen",
                role: "Software Engineer at Google",
                text: "be.quant Judge helped me prepare for my interviews. The problems are well-curated and the explanations are clear.",
              },
              {
                name: "Sarah Johnson",
                role: "Full Stack Developer",
                text: "I love the instant feedback feature. It helps me understand my mistakes immediately and improve faster.",
              },
              {
                name: "Mike Rodriguez",
                role: "CS Student",
                text: "The leaderboard keeps me motivated. Competing with others makes learning fun and engaging.",
              },
            ].map((testimonial, idx) => (
              <div
                key={idx}
                className="p-6 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800"
              >
                <p className="text-gray-700 dark:text-gray-300 mb-4 italic">"{testimonial.text}"</p>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <p className="font-semibold text-black dark:text-white">{testimonial.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-orange-600 dark:bg-orange-700 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Level Up?</h2>
          <p className="text-orange-100 text-lg mb-8">Join thousands of developers improving their coding skills</p>
          <Link href="/problems">
            <Button
              size="lg"
              className="bg-white hover:bg-gray-100 text-orange-600 px-8 py-6 text-lg font-semibold rounded-lg transition-colors"
            >
              Start Coding Now
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 dark:bg-gray-900 py-8 px-4 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto text-center text-gray-600 dark:text-gray-400 text-sm">
          <p>© 2025 be.quant Judge. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
