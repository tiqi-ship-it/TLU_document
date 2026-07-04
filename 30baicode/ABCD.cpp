#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main()
{
	string w;
	cout << "Nhap W = ";
	getline(cin,w);
	string s;
	
	for(int i = 1; i <= 3;i++)
	{
		s+=w;
	}
	cout << "Cac xau con la:";
	for(int i = 0; i < s.size();i++)
	{
		if(i%3==0)
		cout << endl;
		cout <<s[i];
	}
	cout << endl;
	return 0;
}
